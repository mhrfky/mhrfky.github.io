import React from 'react';

/**
 * Section class - Represents a section with a sticky background and scrollable content
 * Direct implementation of the structure from working App.jsx
 */
class Section {
  constructor({
    id,
    title = '',
    subtitle = '',
    height = '300vh', // Default to 300vh for scrollable height
    backgroundComponent = null,
    backgroundProps = {},
    contentComponents = []
  }) {
    this.id = id;
    this.title = title;
    this.subtitle = subtitle;
    this.height = height;
    this.backgroundComponent = backgroundComponent;
    this.backgroundProps = backgroundProps || {};
    this.contentComponents = contentComponents || [];
  }

  /**
   * Renders the section with exactly the same structure as in App.jsx
   */
  render() {
    const BackgroundComponent = this.backgroundComponent;
    
    return (
      <div 
        id={this.id}
        style={{ 
          position: 'relative',
          width: '100%', 
          height: this.height, // This defines the full scrollable height
        }}
      >
        {/* Background component container - sticky to keep it visible */}
        <div
          style={{
            width: '100%',
            height: '100vh', // Viewport height for the canvas
            position: 'sticky',
            top: 0,
            left: 0,
            zIndex: 0
          }}
        >
          {BackgroundComponent && (
            <BackgroundComponent 
              {...this.backgroundProps}
            />
          )}
        </div>
        
        {/* Content overlay */}
        <div style={{ 
          position: 'absolute', 
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          pointerEvents: 'none'  // Allow clicking through to background
        }}>
          {/* Render title/subtitle if provided */}
          {(this.title || this.subtitle) && (
            <div style={{ 
              height: '100vh', 
              display: 'flex', 
              flexDirection: 'column',
              alignItems: 'center', 
              justifyContent: 'center',
              pointerEvents: 'auto'  // Re-enable pointer events for text
            }}>
              {this.title && <h1 style={{ color: 'white', pointerEvents: 'auto' }}>{this.title}</h1>}
              {this.subtitle && <h2 style={{ color: 'white', pointerEvents: 'auto' }}>{this.subtitle}</h2>}
            </div>
          )}
          
          {/* Render provided content components */}
          {this.contentComponents.map((content, index) => {
            // For component classes
            if (typeof content === 'object' && content.render) {
              return (
                <div 
                  key={`content-${index}`} 
                  style={{ pointerEvents: 'auto' }}
                >
                  {content.render()}
                </div>
              );
            }
            
            // For React components or JSX elements
            return (
              <div 
                key={`content-${index}`} 
                style={{ pointerEvents: 'auto' }}
              >
                {content}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
}

export default Section;