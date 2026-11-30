/**
 * Password-based note encryption built on the native Web Crypto API.
 *
 * Output: base64(salt | iv | AES-256-GCM ciphertext with auth tag).
 * The key is derived from the password with PBKDF2-HMAC-SHA256.
 *
 * `crypto.subtle` is only available in secure contexts (HTTPS or localhost).
 */
const SALT_BYTES = 16;
const IV_BYTES = 12;
// OWASP recommendation for PBKDF2-HMAC-SHA256
const PBKDF2_ITERATIONS = 600_000;

/** Wrong password, or the ciphertext is corrupted or has been tampered with. */
export class DecryptionError extends Error {
	override name = "DecryptionError";
}

/**
 * Leading and trailing whitespace is never part of the password, so that e.g.
 * a space picked up while copying it does not make the note unreadable.
 */
export function normalizePassword(password: string): string {
	return password.trim();
}

export async function encryptNote(
	content: string,
	password: string,
): Promise<string> {
	const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
	const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
	const key = await deriveKey(password, salt, "encrypt");
	const ciphertext = new Uint8Array(
		await crypto.subtle.encrypt(
			{ name: "AES-GCM", iv },
			key,
			new TextEncoder().encode(content),
		),
	);

	const payload = new Uint8Array(SALT_BYTES + IV_BYTES + ciphertext.length);
	payload.set(salt, 0);
	payload.set(iv, SALT_BYTES);
	payload.set(ciphertext, SALT_BYTES + IV_BYTES);

	return toBase64(payload);
}

export async function decryptNote(
	encrypted: string,
	password: string,
): Promise<string> {
	let payload: Uint8Array<ArrayBuffer>;
	try {
		payload = fromBase64(encrypted);
	} catch (cause) {
		throw new DecryptionError("Note is not valid base64", { cause });
	}

	const salt = payload.slice(0, SALT_BYTES);
	const iv = payload.slice(SALT_BYTES, SALT_BYTES + IV_BYTES);
	const ciphertext = payload.slice(SALT_BYTES + IV_BYTES);
	const key = await deriveKey(password, salt, "decrypt");

	try {
		const content = await crypto.subtle.decrypt(
			{ name: "AES-GCM", iv },
			key,
			ciphertext,
		);
		return new TextDecoder("utf-8", { ignoreBOM: true }).decode(content);
	} catch (cause) {
		throw new DecryptionError("Authentication failed", { cause });
	}
}

async function deriveKey(
	password: string,
	salt: Uint8Array<ArrayBuffer>,
	usage: "encrypt" | "decrypt",
): Promise<CryptoKey> {
	const passwordKey = await crypto.subtle.importKey(
		"raw",
		new TextEncoder().encode(normalizePassword(password)),
		"PBKDF2",
		false,
		["deriveKey"],
	);

	return crypto.subtle.deriveKey(
		{ name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS },
		passwordKey,
		{ name: "AES-GCM", length: 256 },
		false,
		[usage],
	);
}

function toBase64(bytes: Uint8Array): string {
	let binary = "";
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
	return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}
