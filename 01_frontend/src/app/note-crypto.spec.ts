import { DecryptionError, decryptNote, encryptNote } from "./note-crypto";

describe("note-crypto", () => {
	const password = "correct horse";

	it.each([
		["ASCII", "secret"],
		["Unicode", "Zażółć gęślą jaźń 🔐"],
		["a replacement character", "a�b"],
		["a leading BOM", "﻿secret"],
		["large content", "x".repeat(500_000)],
	])("should round-trip %s", async (_, content) => {
		const encrypted = await encryptNote(content, password);

		expect(await decryptNote(encrypted, password)).toBe(content);
	});

	it.each([
		["when encrypting", `  ${password}\n`, password],
		["when decrypting", password, `\t${password}  `],
	])("should ignore whitespace around the password %s", async (_, a, b) => {
		expect(await decryptNote(await encryptNote("secret", a), b)).toBe("secret");
	});

	it("should keep whitespace inside the password", async () => {
		const encrypted = await encryptNote("secret", password);

		await expect(
			decryptNote(encrypted, password.replace(" ", "")),
		).rejects.toBeInstanceOf(DecryptionError);
	});

	it("should produce a different ciphertext every time", async () => {
		expect(await encryptNote("secret", password)).not.toBe(
			await encryptNote("secret", password),
		);
	});

	it("should reject a wrong password", async () => {
		const encrypted = await encryptNote("secret", password);

		await expect(decryptNote(encrypted, "wrong")).rejects.toBeInstanceOf(
			DecryptionError,
		);
	});

	// salt, iv, ciphertext
	it.each([0, 16, 28])("should reject a change in byte %i", async (index) => {
		const bytes = Uint8Array.from(
			atob(await encryptNote("secret", password)),
			(char) => char.charCodeAt(0),
		);
		bytes[index] ^= 1;
		const tampered = btoa(String.fromCharCode(...bytes));

		await expect(decryptNote(tampered, password)).rejects.toBeInstanceOf(
			DecryptionError,
		);
	});

	it.each([
		["empty", ""],
		["not base64", "%%%"],
		["truncated", btoa("short")],
		// "Salted__" + 8 bytes of salt + one AES block
		["in the crypto-js format", btoa(`Salted__${"x".repeat(24)}`)],
	])("should reject input that is %s", async (_, encrypted) => {
		await expect(decryptNote(encrypted, password)).rejects.toBeInstanceOf(
			DecryptionError,
		);
	});
});
