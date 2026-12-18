"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import type { ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Watermelon UI "accordion-4", adapted to take its items as a prop.
export type Accordion4Item = { value: string; title: string; content: ReactNode };

const Accordion4 = ({
  items,
  defaultValue,
}: {
  items: readonly Accordion4Item[];
  defaultValue?: string[];
}) => {
  return (
    <Accordion className="w-full space-y-2" defaultValue={defaultValue} multiple>
      {items.map((item) => (
        <AccordionItem
          className="rounded-lg border border-border border-b bg-card transition-[border-color,box-shadow] data-open:border-zinc-600 data-open:shadow-lg"
          key={item.value}
          value={item.value}
        >
          <AccordionTrigger className="px-5 py-4 text-[15px] hover:no-underline [&_[data-slot=accordion-trigger-icon]]:hidden">
            <span className="flex w-full items-center justify-between gap-4">
              <span>{item.title}</span>
              <span className="relative size-3 shrink-0 text-muted-foreground">
                <PlusIcon className="absolute inset-0 size-3 group-aria-expanded/accordion-trigger:hidden" />
                <MinusIcon className="absolute inset-0 hidden size-3 group-aria-expanded/accordion-trigger:block" />
              </span>
            </span>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-4 text-[15px] text-zinc-300 leading-relaxed">
            {item.content}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
};

export default Accordion4;
