-- Supprimer l'enum existant s'il existe (pour permettre la regénération avec les bonnes valeurs)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'subject_enum') THEN
        ALTER TABLE "public"."fiche" ALTER COLUMN "subject" SET DATA TYPE text;
        DROP TYPE "public"."subject_enum";
    END IF;
END $$;--> statement-breakpoint
CREATE TYPE "public"."subject_enum" AS ENUM('histoire', 'philosophie', 'litterature', 'ses', 'maths', 'anglais');--> statement-breakpoint
ALTER TABLE "public"."fiche" ADD COLUMN "content_markdown" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "public"."fiche" ALTER COLUMN "subject" SET DATA TYPE "public"."subject_enum" USING "subject"::"public"."subject_enum";