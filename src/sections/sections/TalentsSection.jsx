import TalentsScene from '../../backgrounds/TalentsScene/TalentsScene';
import Section from '../base/Section';

// Content components for the section
const talentsComponents = [
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <h1 style={{ color: 'white', pointerEvents: 'auto' }}>Beginning the Journey</h1>
    </div>,
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <h1 style={{ color: 'white', pointerEvents: 'auto' }}>Middle of the Path</h1>
    </div>,
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <h1 style={{ color: 'white', pointerEvents: 'auto' }}>End of the Story</h1>
    </div>
  ];
  
// Create a section instance
const TalentsSection = new Section({
    id: 'babylon-section',
    backgroundComponent: TalentsScene,
    backgroundProps: {
    containerStyle: { 
        background: 'linear-gradient(180deg, #000000, #1a1a2e)',
        height: '100%'
    }
    },
    contentComponents: talentsComponents
});

export default TalentsSection;
