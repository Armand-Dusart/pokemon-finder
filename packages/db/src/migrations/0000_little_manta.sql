CREATE TYPE "public"."matchup_effectiveness" AS ENUM('weak', 'resist', 'neutral');--> statement-breakpoint
CREATE TABLE "pokemon" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "pokemon_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"pokedex_number" integer NOT NULL,
	"slug" varchar(64) NOT NULL,
	"name_fr" varchar(128) NOT NULL,
	"name_en" varchar(128) NOT NULL,
	"image_url" varchar(512) NOT NULL,
	"primary_type" varchar(32) NOT NULL,
	"secondary_type" varchar(32),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pokemon_evolutions" (
	"from_pokemon_id" integer NOT NULL,
	"to_pokemon_id" integer NOT NULL,
	"order_index" integer NOT NULL,
	CONSTRAINT "pokemon_evolutions_from_pokemon_id_to_pokemon_id_pk" PRIMARY KEY("from_pokemon_id","to_pokemon_id")
);
--> statement-breakpoint
CREATE TABLE "pokemon_stats" (
	"pokemon_id" integer PRIMARY KEY NOT NULL,
	"hp" integer NOT NULL,
	"attack" integer NOT NULL,
	"defense" integer NOT NULL,
	"special_attack" integer NOT NULL,
	"special_defense" integer NOT NULL,
	"speed" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pokemon_type_matchups" (
	"pokemon_id" integer NOT NULL,
	"target_type" varchar(32) NOT NULL,
	"effectiveness" "matchup_effectiveness" NOT NULL,
	CONSTRAINT "pokemon_type_matchups_pokemon_id_target_type_pk" PRIMARY KEY("pokemon_id","target_type")
);
--> statement-breakpoint
ALTER TABLE "pokemon_evolutions" ADD CONSTRAINT "pokemon_evolutions_from_pokemon_id_pokemon_id_fk" FOREIGN KEY ("from_pokemon_id") REFERENCES "public"."pokemon"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pokemon_evolutions" ADD CONSTRAINT "pokemon_evolutions_to_pokemon_id_pokemon_id_fk" FOREIGN KEY ("to_pokemon_id") REFERENCES "public"."pokemon"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pokemon_stats" ADD CONSTRAINT "pokemon_stats_pokemon_id_pokemon_id_fk" FOREIGN KEY ("pokemon_id") REFERENCES "public"."pokemon"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pokemon_type_matchups" ADD CONSTRAINT "pokemon_type_matchups_pokemon_id_pokemon_id_fk" FOREIGN KEY ("pokemon_id") REFERENCES "public"."pokemon"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "pokemon_slug_unique" ON "pokemon" USING btree ("slug");