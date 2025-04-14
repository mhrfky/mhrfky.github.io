import Section from "./base/Section";
import WhoAmISubsection from "./variants/WhoAmI/WhoAmISubSection";
import {techStackCards} from "../cardsPlayground/cardsData";
import CardBackground from "../cardsPlayground/CardBackground";

// Create sections with card backgrounds
const whoAmISection = new Section({
  id: 'who-am-i-section',
  title: 'Who Am I',
  backgrounds: [
    {
      component: CardBackground,
      props: {
        id: 'skills-background',
        cardData: techStackCards,
        depth: -10
      }
    }
  ],
  subsections: [
    new WhoAmISubsection({id: 'who-am-i-subsection-1'}),
    new WhoAmISubsection({id: 'who-am-i-subsection-2'})
  ]
});

export { whoAmISection };