

declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface Platform {}
	}

	interface Contact {
		Email: string;
		FirstName?: string;
		LastName?: string;
		Company?: string;
		[key: string]: any;
	}
}

export {};