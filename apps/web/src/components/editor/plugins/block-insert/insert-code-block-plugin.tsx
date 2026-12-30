import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useLexicalEditable } from "@lexical/react/useLexicalEditable";

import { insertCodeBlock } from "@/components/editor/code";
import { IconPlaceholder } from "@/components/editor/icon-placeholder";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function InsertCodeBlockPlugin() {
  const [editor] = useLexicalComposerContext();
  const isEditable = useLexicalEditable();

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon-sm"
            disabled={!isEditable}
            onClick={() => insertCodeBlock(editor)}
          >
            <IconPlaceholder
              lucide="CodeXml"
              tabler="IconCodeDots"
              hugeicons="CodeSquareIcon"
              phosphor="CodeBlockIcon"
              remixicon="RiCodeSSlashLine"
            />
          </Button>
        }
      />
      <TooltipContent>{"Insert Code Block"}</TooltipContent>
    </Tooltip>
  );
}
