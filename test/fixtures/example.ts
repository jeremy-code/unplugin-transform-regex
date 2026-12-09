import { regex } from "regex";

const yearRegex = /\d{4}(?:\d{2})?/;
const monthRegex = /\d{2}/;
const dayRegex = /\d{2}/;
const dateRegex = regex`${yearRegex}-${monthRegex}-${dayRegex}`;
const dateTimeRegex = regex`
  # Year may be 4 or 6 digits
  ${dateRegex}
  T
  # Seconds is optional
  \d{2}:\d{2}(?::\d{2})?
  Z
`;
export { dateRegex, dateTimeRegex };
