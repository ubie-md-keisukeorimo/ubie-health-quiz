import { toRubyHtml } from "../lib/ruby";

type Props = {
  text: string;
  className?: string;
};

export default function RubyText({ text, className }: Props) {
  return <span className={className} dangerouslySetInnerHTML={{ __html: toRubyHtml(text) }} />;
}
