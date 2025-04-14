import SubSection from '../../base/SubSection';
import { getDelay } from '../../utils';
import AnimatedElement from '../../../components/AnimatedElement';
import { Brain, Code, Rocket, Book, PenTool as Tool, Puzzle } from 'lucide-react';
import SkillCard from '../../../components/cards/SkillCard';
/**
 * TalentSubsection class - Represents a talent subsection with title, description, and instances
 * Acts as a container for UI subsections and delegates background management
 * Simplified version without built-in animation logic
 */

class WhoAmISubsection extends SubSection {
    constructor({ id }) {
      super({ id });
      this.traits = [
        {
          icon: <Brain className="w-8 h-8 text-blue-600" />,
          title: "Fast Learner",
          description: "Quick to grasp new concepts and technologies"
        },
        {
          icon: <Code className="w-8 h-8 text-green-600" />,
          title: "Technical Expertise",
          description: "Proficient in C++, ML, and various programming paradigms"
        },
        {
          icon: <Rocket className="w-8 h-8 text-purple-600" />,
          title: "Hardworking",
          description: "Dedicated to delivering high-quality results"
        },
        {
          icon: <Book className="w-8 h-8 text-red-600" />,
          title: "Continuous Learning",
          description: "Always eager to expand knowledge and skills"
        },
        {
          icon: <Tool className="w-8 h-8 text-yellow-600" />,
          title: "Problem Solver",
          description: "Analytical approach to complex challenges"
        },
        {
          icon: <Puzzle className="w-8 h-8 text-indigo-600" />,
          title: "Versatile",
          description: "Adaptable across different technologies and domains"
        }
      ];
    }

    render(params) {
      return (
        <section id="talents-section">
          <div className="section-content">
            {/* Section intro - hide when out of view */}
            <AnimatedElement 
              animationType="zoom-in"
              hideWhenOutOfView={true}
            >
            <div className="section-header" style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 2rem auto' }}>
              <h2 className="section-title">Who am I?</h2>
              <p className="section-subtitle">
                I am a recent graduate from Technical University of Munich (TUM) with a Master's in Informatics 
                focusing around Machine Learning and C++ and a Bachelor's in Computer Science. I can safely say I am
                quite versatile person, with lots of skills under my belt. Always love to learn new things and 
                challenge myself with new projects.
              </p>
            </div>
            </AnimatedElement>
              <div className="skills-grid">
                {this.traits.map((trait, index) =>  (
                  <SkillCard
                    icon={trait.icon}
                    title={trait.title}
                    description={trait.description}
                  />
                ))}
              </div>
          </div>
        </section>
      );
    }
  }
  
  export default WhoAmISubsection;