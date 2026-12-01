import clsx from "clsx";

import { buttonClassName } from "./button-class-name";

/** Phones only: hands an email link's token to the RentTrace app. */
export default function OpenInApp({
  path,
  token,
}: Readonly<{ path: string; token: string }>) {
  return (
    <a
      href={`renttrace://${path}?token=${encodeURIComponent(token)}`}
      className={clsx(buttonClassName("secondary"), "mt-6 w-full md:hidden")}
    >
      Open in the RentTrace app
    </a>
  );
}
