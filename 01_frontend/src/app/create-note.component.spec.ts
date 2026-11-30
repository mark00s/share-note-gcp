import { TestBed } from "@angular/core/testing";
import { ApiService } from "./api.service";
import { AuthService } from "./auth.service";
import { VALIDATION } from "./constants";
import { CreateNoteComponent } from "./create-note.component";

describe("create-note", () => {
	const min = VALIDATION.MIN_PASSWORD_LENGTH;

	it.each([
		["shorter than the minimum", "x".repeat(min - 1), false],
		["of the minimum length", "x".repeat(min), true],
		["of whitespace only", " ".repeat(min), false],
		["padded with whitespace to the minimum", "x".padEnd(min), false],
	])("should validate a password %s", (_, password, valid) => {
		TestBed.configureTestingModule({
			providers: [
				{ provide: ApiService, useValue: {} },
				{ provide: AuthService, useValue: { hasApiKey: () => true } },
			],
		});
		const fixture = TestBed.createComponent(CreateNoteComponent);
		fixture.detectChanges();
		const { noteForm } = fixture.componentInstance;

		noteForm.patchValue({ content: "secret", password });

		expect(noteForm.valid).toBe(valid);
	});
});
