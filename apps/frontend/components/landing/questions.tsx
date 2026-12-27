import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal } from "./reveal";
import { LandingHeading, LandingSection } from "./section";

const QUESTIONS = [
    {
        question: "Is it really free?",
        answer: "Yes. Every feature on this page is included, and you don’t need a card to sign up.",
    },
    {
        question: "When do I get an alert?",
        answer: "After two failed checks in a row, and again when the site is back. One failed check is recorded but doesn’t wake anyone.",
    },
    {
        question: "What counts as down?",
        answer: "No answer in time, a connection that fails, or any response with an error code of 400 or above. You can also name text the page must contain, to catch pages that load but are broken.",
    },
    {
        question: "Which channels can I use?",
        answer: "Slack, Discord and email. You can add several email addresses and test each channel from the Integrations page.",
    },
    {
        question: "Do you watch SSL certificates?",
        answer: "Yes, for every https address. You get a warning 14 days, 7 days and 1 day before one expires.",
    },
    {
        question: "Will I know if a job never runs?",
        answer: "Yes. Tell Uptime how often the job runs and how late it may be. After its first report, you get an alert whenever the next one doesn’t arrive in time.",
    },
];

export function Questions() {
    return (
        <LandingSection
            id="questions"
            className="flex flex-wrap gap-x-18 gap-y-10"
        >
            <Reveal className="flex-[1_1_280px]">
                <LandingHeading title="Good questions" />
            </Reveal>
            <Reveal className="min-w-0 flex-[2_1_300px] sm:flex-[2_1_520px]">
                <Accordion
                    type="single"
                    collapsible
                    defaultValue={QUESTIONS[1].question}
                >
                    {QUESTIONS.map(({ question, answer }) => (
                        <AccordionItem key={question} value={question}>
                            <AccordionTrigger>{question}</AccordionTrigger>
                            <AccordionContent>{answer}</AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </Reveal>
        </LandingSection>
    );
}
