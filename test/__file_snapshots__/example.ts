const dateRegex = /(?:\d{4}(?:\d{2})?)-(?:\d{2})-(?:\d{2})/v;
const dateTimeRegex =
  /(?:\d{4}(?:\d{2})?)-(?:\d{2})-(?:\d{2})T\d{2}:\d{2}(?::\d{2})?(?:)Z/v;
export { dateRegex, dateTimeRegex };
