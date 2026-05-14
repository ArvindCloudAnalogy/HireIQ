import type { DefaultSession } from "next-auth";
import type { JWT as DefaultJWT } from "next-auth/jwt";

import type { Role } from "@/generated/prisma/client";

declare module "next-auth" {
	interface Session {
		user: {
			id: string;
			role: Role;
			avatarUrl?: string | null;
		} & DefaultSession["user"];
	}

	interface User {
		role: Role;
		avatarUrl?: string | null;
	}
}

declare module "next-auth/jwt" {
	interface JWT extends DefaultJWT {
		id?: string;
		role?: Role;
		avatarUrl?: string | null;
	}
}

export {};