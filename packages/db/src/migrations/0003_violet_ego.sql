CREATE TYPE "public"."pokemon_form_kind" AS ENUM('standard', 'mega', 'primal');--> statement-breakpoint
ALTER TABLE "pokemon" ADD COLUMN "form_kind" "pokemon_form_kind" DEFAULT 'standard' NOT NULL;