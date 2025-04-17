import React from 'react';
import Section from './base/Section';
import CardScene from '../cardsPlayground/CardScene';

  // Content components for the section
  const contentComponents = [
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
  const CardSection = new Section({
    id: 'babylon-section',
    backgroundComponent: CardScene,
    backgroundProps: {
      containerStyle: { 
        background: 'linear-gradient(180deg, #000000, #1a1a2e)',
        height: '100%'
      }
    },
    contentComponents: contentComponents
  });
export {CardSection}