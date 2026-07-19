ALTER TABLE "pokemon_evolutions" ADD COLUMN "stage" integer;--> statement-breakpoint
ALTER TABLE "pokemon_evolutions" ADD COLUMN "parent_pokemon_id" integer;--> statement-breakpoint
ALTER TABLE "pokemon_evolutions" ADD CONSTRAINT "pokemon_evolutions_parent_pokemon_id_pokemon_id_fk" FOREIGN KEY ("parent_pokemon_id") REFERENCES "public"."pokemon"("id") ON DELETE cascade ON UPDATE no action;