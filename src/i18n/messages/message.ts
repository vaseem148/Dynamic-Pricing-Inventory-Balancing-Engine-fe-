/** A message with a number in it has one text for each way a language counts: English has two, Arabic six. */
export type EnglishForms = { one: string; other: string };
export type ArabicForms = {
  zero?: string;
  one: string;
  two: string;
  few: string;
  many: string;
  other: string;
};
export type Message = string | EnglishForms | ArabicForms;

/** What the Arabic file of a part has to be: the same keys, and every form that Arabic counts with. */
export type InArabic<Part> = {
  [Key in keyof Part]: Part[Key] extends string ? string : ArabicForms;
};
