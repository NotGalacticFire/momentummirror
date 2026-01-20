"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function ExplainWhyAccordion({ reasons }: { reasons: string[] }) {
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="why">
        <AccordionTrigger>Why this?</AccordionTrigger>
        <AccordionContent>
          <ul className="list-disc space-y-1 pl-5">
            {reasons.map((reason, index) => (
              <li key={`${reason}-${index}`}>{reason}</li>
            ))}
          </ul>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
