import ExperiencesScene from '../../backgrounds/ExperiencesScene/MatrixScene';
import Section from '../base/Section';
// Content components for the matrix section
const contentComponents2 = [
  // First viewport - Regular content at beginning
  <div style={{ 
    height: '100vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center' 
  }}>
    <div style={{ 
      backgroundColor: 'rgba(20, 20, 20, 0.8)', 
      padding: '2rem', 
      borderRadius: '10px', 
      textAlign: 'center',
      boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
    }}>
      <h2 style={{ color: '#aaa', marginBottom: '1rem' }}>Regular Content</h2>
      <p style={{ color: '#aaa' }}>Scroll down to enter the Matrix...</p>
    </div>
  </div>,
  
  // Matrix section 1 - Beginning of Matrix
  <div style={{ 
    height: '100vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center' 
  }}>
    <div style={{ 
      backgroundColor: 'rgba(0, 0, 0, 0.7)', 
      padding: '2rem', 
      borderRadius: '10px', 
      textAlign: 'center' 
    }}>
      <h2 style={{ color: '#00ff44', marginBottom: '1rem' }}>Beginning of Matrix</h2>
      <p style={{ color: '#00ff44' }}>The duck is entering the Matrix</p>
    </div>
  </div>,
  
  // Matrix section 2 - Inside the Matrix
  <div style={{ 
    height: '100vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center' 
  }}>
    <div style={{ 
      backgroundColor: 'rgba(0, 0, 0, 0.7)', 
      padding: '2rem', 
      borderRadius: '10px', 
      textAlign: 'center' 
    }}>
      <h2 style={{ color: '#00ff44', marginBottom: '1rem' }}>Inside the Matrix</h2>
      <p style={{ color: '#00ff44' }}>Duck is centered in the Matrix</p>
    </div>
  </div>,
  
  // Matrix section 3 - Leaving the Matrix
  <div style={{ 
    height: '100vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center' 
  }}>
    <div style={{ 
      backgroundColor: 'rgba(0, 0, 0, 0.7)', 
      padding: '2rem', 
      borderRadius: '10px', 
      textAlign: 'center' 
    }}>
      <h2 style={{ color: '#00ff44', marginBottom: '1rem' }}>just before leaaving the Matrix</h2>
      <p style={{ color: '#00ff44' }}>The duck is approaching the end</p>
    </div>
  </div>,
    // Matrix section 4 - Leaving the Matrix
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center' 
    }}>
      <div style={{ 
        backgroundColor: 'rgba(0, 0, 0, 0.7)', 
        padding: '2rem', 
        borderRadius: '10px', 
        textAlign: 'center' 
      }}>
        <h2 style={{ color: '#00ff44', marginBottom: '1rem' }}>Leaving the Matrix</h2>
        <p style={{ color: '#00ff44' }}>The duck is approaching the end</p>
      </div>
    </div>,
  
  // Regular content at the end
  <div style={{ 
    height: '100vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center' 
  }}>
    <div style={{ 
      backgroundColor: 'rgba(20, 20, 20, 0.8)', 
      padding: '2rem', 
      borderRadius: '10px', 
      textAlign: 'center',
      boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
    }}>
      <h2 style={{ color: '#aaa', marginBottom: '1rem' }}>Regular Content Again</h2>
      <p style={{ color: '#aaa' }}>You've left the Matrix behind</p>
    </div>
  </div>
];

// Create a section instance 
const MatrixSection = new Section({
  id: 'matrix-section',
  height: '500vh', // 5x viewport height for scrolling
  backgroundComponent: ExperiencesScene,
  backgroundProps: {
    containerStyle: { 
      background: 'linear-gradient(180deg, #000000, #111111)'
    }
  },
  contentComponents: contentComponents2
});

export default MatrixSection;