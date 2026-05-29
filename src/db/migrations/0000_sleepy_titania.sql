CREATE TABLE "booth_sessions" (
	"booth_sessions_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"events_id" uuid NOT NULL,
	"session_code" varchar(10) NOT NULL,
	"status" varchar(20) DEFAULT 'active' NOT NULL,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid,
	CONSTRAINT "booth_sessions_session_code_unique" UNIQUE("session_code")
);
--> statement-breakpoint
CREATE TABLE "event_users" (
	"events_id" uuid NOT NULL,
	"users_id" uuid NOT NULL,
	"access_type" varchar(20) DEFAULT 'viewer' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid,
	CONSTRAINT "event_users_events_id_users_id_pk" PRIMARY KEY("events_id","users_id")
);
--> statement-breakpoint
CREATE TABLE "events" (
	"events_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(150) NOT NULL,
	"description" text,
	"location" varchar(255),
	"start_time" timestamp with time zone NOT NULL,
	"end_time" timestamp with time zone NOT NULL,
	"status" varchar(20) DEFAULT 'scheduled' NOT NULL,
	"client_name" varchar(100),
	"access_type" varchar(20) DEFAULT 'viewer' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "menus" (
	"menus_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"permissions_id" uuid,
	"name" varchar(50) NOT NULL,
	"icon" varchar(50),
	"route_path" varchar(100),
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "permissions" (
	"permissions_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"description" varchar(255),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid,
	CONSTRAINT "permissions_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "photos" (
	"photos_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booth_sessions_id" uuid NOT NULL,
	"gdrive_file_id" varchar(255) NOT NULL,
	"gdrive_view_link" text NOT NULL,
	"gdrive_download_link" text NOT NULL,
	"file_size_bytes" bigint,
	"mime_type" varchar(50) DEFAULT 'image/jpeg',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_by" uuid,
	"updated_by" uuid,
	CONSTRAINT "photos_gdrive_file_id_unique" UNIQUE("gdrive_file_id")
);
--> statement-breakpoint
CREATE TABLE "role_permissions" (
	"roles_id" uuid NOT NULL,
	"permissions_id" uuid NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid,
	CONSTRAINT "role_permissions_roles_id_permissions_id_pk" PRIMARY KEY("roles_id","permissions_id")
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"roles_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"description" varchar(255),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid,
	CONSTRAINT "roles_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "sub_menus" (
	"sub_menus_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"menus_id" uuid NOT NULL,
	"permissions_id" uuid,
	"name" varchar(50) NOT NULL,
	"icon" varchar(50),
	"route_path" varchar(100) NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "user_roles" (
	"users_id" uuid NOT NULL,
	"roles_id" uuid NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid,
	CONSTRAINT "user_roles_users_id_roles_id_pk" PRIMARY KEY("users_id","roles_id")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"users_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(50),
	"email" varchar(255) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid,
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "booth_sessions" ADD CONSTRAINT "booth_sessions_events_id_events_events_id_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("events_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booth_sessions" ADD CONSTRAINT "booth_sessions_created_by_users_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booth_sessions" ADD CONSTRAINT "booth_sessions_updated_by_users_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "event_users" ADD CONSTRAINT "event_users_events_id_events_events_id_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("events_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "event_users" ADD CONSTRAINT "event_users_users_id_users_users_id_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("users_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "event_users" ADD CONSTRAINT "event_users_created_by_users_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "event_users" ADD CONSTRAINT "event_users_updated_by_users_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_created_by_users_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_updated_by_users_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menus" ADD CONSTRAINT "menus_permissions_id_permissions_permissions_id_fk" FOREIGN KEY ("permissions_id") REFERENCES "public"."permissions"("permissions_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menus" ADD CONSTRAINT "menus_created_by_users_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menus" ADD CONSTRAINT "menus_updated_by_users_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "permissions" ADD CONSTRAINT "permissions_created_by_users_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "permissions" ADD CONSTRAINT "permissions_updated_by_users_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "photos" ADD CONSTRAINT "photos_booth_sessions_id_booth_sessions_booth_sessions_id_fk" FOREIGN KEY ("booth_sessions_id") REFERENCES "public"."booth_sessions"("booth_sessions_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "photos" ADD CONSTRAINT "photos_created_by_users_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "photos" ADD CONSTRAINT "photos_updated_by_users_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_roles_id_roles_roles_id_fk" FOREIGN KEY ("roles_id") REFERENCES "public"."roles"("roles_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permissions_id_permissions_permissions_id_fk" FOREIGN KEY ("permissions_id") REFERENCES "public"."permissions"("permissions_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_created_by_users_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_updated_by_users_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roles" ADD CONSTRAINT "roles_created_by_users_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roles" ADD CONSTRAINT "roles_updated_by_users_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sub_menus" ADD CONSTRAINT "sub_menus_menus_id_menus_menus_id_fk" FOREIGN KEY ("menus_id") REFERENCES "public"."menus"("menus_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sub_menus" ADD CONSTRAINT "sub_menus_permissions_id_permissions_permissions_id_fk" FOREIGN KEY ("permissions_id") REFERENCES "public"."permissions"("permissions_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sub_menus" ADD CONSTRAINT "sub_menus_created_by_users_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sub_menus" ADD CONSTRAINT "sub_menus_updated_by_users_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_users_id_users_users_id_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("users_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_roles_id_roles_roles_id_fk" FOREIGN KEY ("roles_id") REFERENCES "public"."roles"("roles_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_created_by_users_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_updated_by_users_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("users_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_booth_sessions_event" ON "booth_sessions" USING btree ("events_id");--> statement-breakpoint
CREATE INDEX "idx_booth_sessions_code" ON "booth_sessions" USING btree ("session_code");--> statement-breakpoint
CREATE INDEX "idx_event_users_user" ON "event_users" USING btree ("users_id");--> statement-breakpoint
CREATE INDEX "idx_menus_order" ON "menus" USING btree ("sort_order");--> statement-breakpoint
CREATE INDEX "idx_photos_session" ON "photos" USING btree ("booth_sessions_id");--> statement-breakpoint
CREATE INDEX "idx_photos_gdrive_id" ON "photos" USING btree ("gdrive_file_id");--> statement-breakpoint
CREATE INDEX "idx_photos_deleted_at" ON "photos" USING btree ("deleted_at") WHERE deleted_at IS NULL;--> statement-breakpoint
CREATE INDEX "idx_sub_menus_parent" ON "sub_menus" USING btree ("menus_id");--> statement-breakpoint
CREATE INDEX "idx_sub_menus_order" ON "sub_menus" USING btree ("sort_order");--> statement-breakpoint
CREATE INDEX "idx_users_email" ON "users" USING btree ("email");