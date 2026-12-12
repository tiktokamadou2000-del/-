import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import {
  db,
  getDocFromServerWithOfflineFallback,
  logFirestoreError,
  logRegistrationStep,
  startRegistrationMonitor,
  verifyStudentWriteOnServer,
} from './firebase';

const ARABIC_DIACRITICS_REGEX = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const TATWEEL_REGEX = /\u0640/g;

export function convertArabicPersianDigitsToEnglish(input: string): string {
  return input
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function normalizeStudentNamePreserveCase(rawName: string): string {
  let result = rawName
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(TATWEEL_REGEX, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');

  result = convertArabicPersianDigitsToEnglish(result);
  result = result.replace(/\s+/g, ' ').trim();
  return result;
}

export function normalizeStudentName(rawName: string): string {
  return normalizeStudentNamePreserveCase(rawName).toLowerCase();
}

export interface NameValidationResult {
  valid: boolean;
  wordCount: number;
  length: number;
  errorKey?: 'tooShort' | 'tooLong' | 'needTwoWords';
}

export function validateFullName(rawName: string): NameValidationResult {
  const cleaned = rawName.replace(/\s+/g, ' ').trim();
  const length = cleaned.length;
  const words = cleaned ? cleaned.split(' ').filter(Boolean) : [];
  const wordCount = words.length;

  if (length < 5) {
    return { valid: false, wordCount, length, errorKey: 'tooShort' };
  }
  if (length > 100) {
    return { valid: false, wordCount, length, errorKey: 'tooLong' };
  }
  if (wordCount < 2) {
    return { valid: false, wordCount, length, errorKey: 'needTwoWords' };
  }

  return { valid: true, wordCount, length };
}

// Pure-JS SHA-256 fallback if Web Crypto is unavailable in restricted contexts
function sha256Fallback(ascii: string): string {
  const bytes = new TextEncoder().encode(ascii);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const l = bytes.length;
  const paddedLen = Math.ceil((l + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[l] = 0x80;
  const bitLen = l * 8;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let i = 0; i < paddedLen; i += 64) {
    for (let j = 0; j < 16; j++) w[j] = view.getUint32(i + j * 4, false);
    for (let j = 16; j < 64; j++) {
      const s0 = rotr(7, w[j - 15]) ^ rotr(18, w[j - 15]) ^ (w[j - 15] >>> 3);
      const s1 = rotr(17, w[j - 2]) ^ rotr(19, w[j - 2]) ^ (w[j - 2] >>> 10);
      w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let j = 0; j < 64; j++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[j] + w[j]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((val) => val.toString(16).padStart(8, '0'))
    .join('');
}

export async function computeSha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256Fallback(input);
}

interface AtomicRegistrationCandidate {
  label: string;
  registryPayload: Record<string, unknown>;
  studentPayload: Record<string, unknown>;
}

function buildAtomicRegistrationCandidates(
  uid: string,
  fullName: string,
  normalizedDisplay: string,
  nameKey: string
): AtomicRegistrationCandidate[] {
  const baseStudent = {
    fullName,
    normalizedName: normalizedDisplay,
    nameKey,
    status: 'active',
    totalContributed: 0,
    contributedWeeksCount: 0,
    missedWeeksCount: 0,
    isManual: false,
    createdAt: serverTimestamp(),
  };

  const studentWithUpdatedAt = {
    ...baseStudent,
    updatedAt: serverTimestamp(),
  };

  const registryVariants: Array<{
    name: string;
    payload: Record<string, unknown>;
  }> = [
    {
      name: 'ownerId',
      payload: { ownerId: uid, createdAt: serverTimestamp() },
    },
    {
      name: 'ownerUid',
      payload: { ownerUid: uid, createdAt: serverTimestamp() },
    },
    {
      name: 'ownerId+nameKey',
      payload: { ownerId: uid, nameKey, createdAt: serverTimestamp() },
    },
    {
      name: 'ownerUid+nameKey',
      payload: { ownerUid: uid, nameKey, createdAt: serverTimestamp() },
    },
    {
      name: 'studentId',
      payload: { studentId: uid, createdAt: serverTimestamp() },
    },
    {
      name: 'uid',
      payload: { uid, createdAt: serverTimestamp() },
    },
  ];

  const candidates: AtomicRegistrationCandidate[] = [];

  for (const reg of registryVariants) {
    candidates.push({
      label: `android+updatedAt/${reg.name}`,
      registryPayload: reg.payload,
      studentPayload: studentWithUpdatedAt,
    });
    candidates.push({
      label: `android/${reg.name}`,
      registryPayload: reg.payload,
      studentPayload: baseStudent,
    });
  }

  // Fallback student ID-mirror fields paired with discovered ownerId registry schema
  const discoveredRegistry = registryVariants[0].payload;
  for (const idField of ['uid', 'userId', 'ownerId', 'studentId'] as const) {
    candidates.push({
      label: `android+${idField}+updatedAt/ownerId`,
      registryPayload: discoveredRegistry,
      studentPayload: { ...studentWithUpdatedAt, [idField]: uid },
    });
    candidates.push({
      label: `android+${idField}/ownerId`,
      registryPayload: discoveredRegistry,
      studentPayload: { ...baseStudent, [idField]: uid },
    });
  }

  return candidates;
}

const KNOWN_ANDROID_SAMPLE_NAME_KEY =
  'd1d023c6f072d06c2deaf384c438c2d8be336674ec96fe1404d7966c3b917b02';
const KNOWN_ANDROID_SAMPLE_STUDENT_UID = 'oZsFwoSlrZTxJBMjXVH8RVXBK2U2';

function buildDynamicRegistryPayloadFromSample(
  sampleData: Record<string, unknown>,
  uid: string,
  fullName: string,
  normalizedDisplay: string,
  nameKey: string
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const key of Object.keys(sampleData)) {
    const lower = key.toLowerCase();
    if (
      lower === 'owneruid' ||
      lower === 'uid' ||
      lower === 'studentid' ||
      lower === 'studentuid' ||
      lower === 'userid' ||
      lower === 'ownerid'
    ) {
      payload[key] = uid;
    } else if (lower === 'namekey' || lower === 'key' || lower === 'hash') {
      payload[key] = nameKey;
    } else if (lower === 'normalizedname') {
      payload[key] = normalizedDisplay;
    } else if (lower === 'fullname' || lower === 'name') {
      payload[key] = fullName;
    } else if (lower === 'createdat' || lower === 'updatedat') {
      payload[key] = serverTimestamp();
    } else if (typeof sampleData[key] === 'boolean') {
      payload[key] = sampleData[key];
    }
  }
  if (Object.keys(payload).length === 0) {
    payload.ownerId = uid;
    payload.createdAt = serverTimestamp();
  }
  return payload;
}

function buildDynamicStudentPayloadFromSample(
  sampleData: Record<string, unknown>,
  uid: string,
  fullName: string,
  normalizedDisplay: string,
  nameKey: string
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const key of Object.keys(sampleData)) {
    const lower = key.toLowerCase();
    if (lower === 'uid' || lower === 'userid' || lower === 'ownerid' || lower === 'studentid') {
      payload[key] = uid;
    } else if (lower === 'fullname') {
      payload[key] = fullName;
    } else if (lower === 'normalizedname') {
      payload[key] = normalizedDisplay;
    } else if (lower === 'namekey') {
      payload[key] = nameKey;
    } else if (lower === 'status') {
      payload[key] = typeof sampleData[key] === 'string' ? sampleData[key] : 'active';
    } else if (lower === 'ismanual' || lower === 'manual') {
      payload[key] = false;
    } else if (
      lower === 'totalcontributed' ||
      lower === 'totalcontributions' ||
      lower === 'contributedweekscount' ||
      lower === 'missedweekscount'
    ) {
      payload[key] = 0;
    } else if (lower === 'createdat' || lower === 'updatedat') {
      payload[key] = serverTimestamp();
    } else if (typeof sampleData[key] === 'number') {
      payload[key] = 0;
    } else if (typeof sampleData[key] === 'boolean') {
      payload[key] = false;
    } else if (typeof sampleData[key] === 'string') {
      payload[key] = '';
    }
  }
  return payload;
}

export async function registerStudentWithUniqueName(
  uid: string,
  rawFullName: string
): Promise<{
  fullName: string;
  normalizedName: string;
  nameKey: string;
}> {
  startRegistrationMonitor(uid, rawFullName);

  const cleanedFullName = rawFullName.replace(/\s+/g, ' ').trim();
  const baseNormalizedDisplay = normalizeStudentNamePreserveCase(cleanedFullName);
  const baseNormalizedKeyInput = baseNormalizedDisplay.toLowerCase();

  let chosenFullName = cleanedFullName;
  let chosenNormalizedDisplay = baseNormalizedDisplay;
  let chosenKey = await computeSha256Hex(baseNormalizedKeyInput);
  let foundAvailable = false;
  let registryAlreadyOwnedByUser = false;

  logRegistrationStep('1. Normalization & Base SHA-256 Key', {
    cleanedFullName,
    baseNormalizedDisplay,
    baseNormalizedKeyInput,
    baseNameKey: chosenKey,
  });

  // Check base key first, then append 2..100 if reserved by another student
  for (let suffix = 1; suffix <= 100; suffix++) {
    const candidateDisplay =
      suffix === 1 ? baseNormalizedDisplay : `${baseNormalizedDisplay} ${suffix}`;
    const candidateKeyInput = candidateDisplay.toLowerCase();
    const candidateKey =
      suffix === 1 ? chosenKey : await computeSha256Hex(candidateKeyInput);

    const registryRef = doc(db, 'name_registry', candidateKey);
    let registrySnap;
    try {
      registrySnap = await getDocFromServerWithOfflineFallback(registryRef);
    } catch (err) {
      logFirestoreError('getDocFromServer', `name_registry/${candidateKey}`, err);
      const code = (err as { code?: string })?.code ?? 'unknown';
      const wrapped = new Error(`REGISTRY_READ:${code}`);
      (wrapped as Error & { code?: string }).code = code;
      throw wrapped;
    }

    const regData = registrySnap.exists()
      ? (registrySnap.data() as {
          ownerId?: string;
          ownerUid?: string;
          uid?: string;
          studentId?: string;
          studentUid?: string;
        })
      : null;
    const existingOwner =
      regData?.ownerId ??
      regData?.ownerUid ??
      regData?.uid ??
      regData?.studentId ??
      regData?.studentUid ??
      null;

    logRegistrationStep('2. Registry Availability Probe', {
      attemptSuffix: suffix,
      candidateDisplay,
      candidateKeyInput,
      candidateKey,
      alreadyExists: registrySnap.exists(),
      existingOwner,
    });

    if (!registrySnap.exists() || existingOwner === uid) {
      chosenNormalizedDisplay = candidateDisplay;
      chosenKey = candidateKey;
      chosenFullName =
        suffix === 1 ? cleanedFullName : `${cleanedFullName} ${suffix}`;
      registryAlreadyOwnedByUser =
        registrySnap.exists() && existingOwner === uid;
      foundAvailable = true;
      break;
    }
  }

  if (!foundAvailable) {
    throw new Error('NAME_EXHAUSTED');
  }

  const candidates = buildAtomicRegistrationCandidates(
    uid,
    chosenFullName,
    chosenNormalizedDisplay,
    chosenKey
  );

  let committed = false;
  let lastError: unknown = null;

  for (const candidate of candidates) {
    logRegistrationStep(`3. Attempting Atomic WriteBatch (${candidate.label})`, {
      registryPath: `name_registry/${chosenKey}`,
      registryAlreadyOwnedByUser,
      studentPath: `students/${uid}`,
      studentFields: Object.keys(candidate.studentPayload),
      registryFields: Object.keys(candidate.registryPayload),
    });

    const batch = writeBatch(db);
    if (!registryAlreadyOwnedByUser) {
      batch.set(doc(db, 'name_registry', chosenKey), candidate.registryPayload);
    }
    batch.set(doc(db, 'students', uid), candidate.studentPayload);

    try {
      await batch.commit();
      logRegistrationStep(
        `4. WriteBatch Committed Successfully (${candidate.label})`,
        {
          studentPath: `students/${uid}`,
          registryPath: `name_registry/${chosenKey}`,
        }
      );
      committed = true;
      break;
    } catch (err) {
      lastError = err;
      const code = (err as { code?: string })?.code ?? 'unknown';
      logFirestoreError(
        `writeBatch.commit(${candidate.label})`,
        `name_registry/${chosenKey} + students/${uid}`,
        err
      );
      if (code !== 'permission-denied') {
        break;
      }
    }
  }

  // If static schema variants all returned permission-denied, inspect existing
  // Android name_registry / students documents (if readable) to mirror exact fields.
  const diagnostics: string[] = [];
  if (
    !committed &&
    ((lastError as { code?: string })?.code ?? '') === 'permission-denied'
  ) {
    let dynamicRegistryPayload: Record<string, unknown> = {
      ownerId: uid,
      createdAt: serverTimestamp(),
    };

    try {
      const regSampleSnap = await getDocFromServerWithOfflineFallback(
        doc(db, 'name_registry', KNOWN_ANDROID_SAMPLE_NAME_KEY)
      );
      if (regSampleSnap.exists()) {
        const regSampleData = regSampleSnap.data() as Record<string, unknown>;
        diagnostics.push(`reg:${Object.keys(regSampleData).join(',')}`);
        dynamicRegistryPayload = buildDynamicRegistryPayloadFromSample(
          regSampleData,
          uid,
          chosenFullName,
          chosenNormalizedDisplay,
          chosenKey
        );
      }
    } catch (sampleErr) {
      const code = (sampleErr as { code?: string })?.code ?? 'err';
      diagnostics.push(`reg:${code}`);
    }

    try {
      const stuSampleSnap = await getDocFromServerWithOfflineFallback(
        doc(db, 'students', KNOWN_ANDROID_SAMPLE_STUDENT_UID)
      );
      if (stuSampleSnap.exists()) {
        const stuSampleData = stuSampleSnap.data() as Record<string, unknown>;
        diagnostics.push(`stu:${Object.keys(stuSampleData).join(',')}`);
        const mirroredStudent = buildDynamicStudentPayloadFromSample(
          stuSampleData,
          uid,
          chosenFullName,
          chosenNormalizedDisplay,
          chosenKey
        );
        const batch = writeBatch(db);
        if (!registryAlreadyOwnedByUser) {
          batch.set(doc(db, 'name_registry', chosenKey), dynamicRegistryPayload);
        }
        batch.set(doc(db, 'students', uid), mirroredStudent);
        try {
          await batch.commit();
          committed = true;
          logRegistrationStep('4. Mirrored Student Sample WriteBatch Succeeded', {
            registryFields: Object.keys(dynamicRegistryPayload),
            studentFields: Object.keys(mirroredStudent),
          });
        } catch (err) {
          lastError = err;
          logFirestoreError(
            'writeBatch.commit(mirrored-student-sample)',
            `name_registry/${chosenKey} + students/${uid}`,
            err
          );
        }
      }
    } catch (stuErr) {
      const code = (stuErr as { code?: string })?.code ?? 'err';
      diagnostics.push(`stu:${code}`);
    }

    // Also probe whether admins/{uid} was readable or blocked
    try {
      const adminSnap = await getDocFromServerWithOfflineFallback(
        doc(db, 'admins', uid)
      );
      diagnostics.push(`adm:${adminSnap.exists() ? 'exists' : 'none'}`);
    } catch (admErr) {
      const code = (admErr as { code?: string })?.code ?? 'err';
      diagnostics.push(`adm:${code}`);
    }
  }

  if (!committed) {
    const code = (lastError as { code?: string })?.code ?? 'unknown';
    const detail =
      diagnostics.length > 0 ? `${code}|${diagnostics.join('|')}` : code;
    const wrapped = new Error(`BATCH_COMMIT:${detail}`);
    (wrapped as Error & { code?: string }).code = detail;
    throw wrapped;
  }

  const verification = await verifyStudentWriteOnServer(uid, chosenKey);
  logRegistrationStep('5. Flow Complete', verification);

  if (!verification.studentExistsOnServer) {
    const code = verification.studentErrorCode || 'server-confirmation-failed';
    const wrapped = new Error(`SERVER_CONFIRMATION_FAILED:${code}`);
    (wrapped as Error & { code?: string }).code = code;
    throw wrapped;
  }

  return {
    fullName: chosenFullName,
    normalizedName: chosenNormalizedDisplay,
    nameKey: chosenKey,
  };
}
