import { regex } from "regex";

const year = String.raw`\d{4}`;
const month = /\d{2}/;
const day = new RegExp("\\d{2}");

const date = regex`${new RegExp(year)}-${month}-${day}`;

const hours = /\d{2}/;
const minutes = "\\d{2}";
// oxlint-disable-next-line typescript/no-unnecessary-template-expression
const seconds = `\\d{${2}}`;
const time = regex`${hours}:${new RegExp(minutes)}(?::${new RegExp(seconds)})?Z`;

const datetime = regex`${date}T${time}`;

export { date, datetime };
