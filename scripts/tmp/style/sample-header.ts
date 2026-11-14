/**
 * Part H — Functions for Text, Numbers & Dates.
 *
 * The built-in function toolkit: clean and build text (case, trim, concat,
 * slicing, split_part, LIKE patterns), the date/time type system (date,
 * timestamp, timestamptz, interval, extract, age), date arithmetic with
 * intervals and date_trunc buckets, and formatting/casting with to_char,
 * to_date, CAST and :: — always sorting on typed values.
 * Every verified output comes from the compute/verify pipeline.
 */
import type { Part } from "@/lib/sqlcourse/types";

export const SQL_PART_H: Part = {
  letter: "H",
  title: "Functions for Text, Numbers & Dates",
  tagline: "Clean, slice, match, format and compute with built-in functions.",
  description:
    "Columns rarely arrive shaped the way the report needs them: names shout in capitals, emails hide a username and a domain inside one string, dates arrive as text, and the database answers 10939.50 where a human wants '$10,939.50'. Part H is the built-in function toolkit: clean and build text with upper, initcap, trim, concat_ws, split_part, replace, lpad and LIKE patterns; master the date/time type system — date, timestamp, timestamptz, interval — with extract and age; do arithmetic with intervals, day counts and date_trunc buckets; and format anything for humans with to_char, while casting safely and never letting a formatted string anywhere near your ORDER BY.",
  stub: false,
  lessons: [
    {
      slug: "h-01",
      title: "Working with text I",
      minutes: 13,
      summary: "upper, lower and initcap for casing, length to measure, the trim family to strip the ends, and — the heart of it — gluing columns into labels with ||, concat and concat_ws when NULL is watching.",
      kind: "coding",
      dataset: "ecommerce",
      objectives: [
        "Change letter case with upper, lower and initcap — and know when each is safe",
        "Measure text with length and strip stray whitespace with trim, ltrim, rtrim and btrim",
        "Glue strings together with ||, concat and concat_ws — and predict what NULL does to each",
        "Build readable labels (order banners, shipping lines) from raw columns",
      ],
      why: "Databases store text the way it was typed: product names in CamelCase from one supplier, brand codes in lowercase from another, form fields padded with stray spaces. Reports need the opposite — clean, consistent, human-readable text. This lesson is your text cleaning kit: change case, measure with length, strip the ends with trim, and — most important — glue columns into labels with ||, concat and concat_ws, where a single NULL decides which of the three spellings survives. Master that one rule and your labels stop vanishing overnight.",
      blocks: [
        {
          kind: "text",
          text: "Text functions take text in and give text back — no tables touched, no rows harmed. The workhorses come in three families: **casing** (`upper`, `lower`, `initcap`), **measuring and cleaning** (`length`, `trim` and friends), and **gluing** (`||`, `concat`, `concat_ws`). ShopSphere's catalog shows all three problems at once:",
        },
        {
