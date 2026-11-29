import LocalTime from "@/components/common/local-time";
import type { InformationMessage } from "@/types/evidence/models";

export default function InformationThread({
  messages,
}: Readonly<{ messages: InformationMessage[] }>) {
  if (messages.length === 0) return null;

  return (
    <ul className="mt-2 flex flex-col gap-1">
      {messages.map((message) => (
        <li
          key={`${message.kind}-${message.at}`}
          className="text-sm text-foreground/80"
        >
          <span className="font-medium">
            {message.by} {message.kind === "QUESTION" ? "asked" : "replied"}
          </span>
          <span className="text-foreground/60">
            {" "}
            · <LocalTime iso={message.at} />
          </span>
          <p className="whitespace-pre-line">{message.text}</p>
        </li>
      ))}
    </ul>
  );
}
