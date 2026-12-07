import { regex } from "regex";

const foo = regex`${new RegExp(".")}`;
const bar = regex`${/\d{4}/}-${/\d{2}/}-${/\d{2}/}`;
// https://github.com/slevithan/babel-plugin-transform-regex/tree/main#-example
const ipv4 = regex`
  ^ \g<byte> (\.\g<byte>){3} $

  (?(DEFINE)
    (?<byte> 2[0-4]\d | 25[0-5] | 1\d\d | [1-9]?\d)
  )
`;

export { foo, bar, ipv4 };
