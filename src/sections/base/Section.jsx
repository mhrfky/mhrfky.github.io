import React from 'react';
import SectionBackground from './SectionBackground';

/**
 * Section class - Represents a main section with subsections and metadata
 * Now with proper full-section background coverage
 */
class Section {
  constructor({
    id,
    title = '',
    subtitle = '',
    order,
    showInNavigation = true,
    backgrounds = [],
    subsections = [],
    props = {}
  }) {
    this.id = id;
    this.title = title;
    this.subtitle = subtitle;
    this.order = order;
    this.showInNavigation = showInNavigation;
    this.background = new SectionBackground(backgrounds);
    this.subsections = subsections;
    this.props = props;
    
    // State properties
    this.isActive = false;
    this.isVisible = false;
    this.progress = 0; // 0 to 1, scroll progress through section
    
    // Reference to the section DOM element (will be set when rendered)
    this.sectionRef = React.createRef();
  }

  setActive(isActive) {
    this.isActive = isActive;
  }

  setVisible(isVisible) {
    this.isVisible = isVisible;
  }

  setProgress(progress) {
    this.progress = Math.max(0, Math.min(1, progress));
  }

  calculateSectionProgress(scrollPosition) {
    if (!this.sectionRef.current) return;

    const sectionEl = this.sectionRef.current;
    const rect = sectionEl.getBoundingClientRect();
    
    // Section position relative to the document
    const sectionTop = window.scrollY + rect.top;
    const sectionHeight = rect.height;
    
    // Viewport dimensions
    const viewportHeight = window.innerHeight;
    
    // Calculate progress based on section visibility within viewport
    const distanceFromBottom = (sectionTop + sectionHeight) - (scrollPosition + viewportHeight);
    const totalDistance = sectionHeight + viewportHeight;
    const progress = 1 - (distanceFromBottom / totalDistance);
    
    // Update progress state
    this.setProgress(Math.max(0, Math.min(1, progress)));
  }

  getNavigationData() {
    if (!this.showInNavigation) return null;
    
    return {
      id: this.id,
      title: this.title,
      order: this.order,
      isActive: this.isActive
    };
  }

  /**
   * Render all backgrounds for this section in a container that covers the entire section
   * @param {number} scrollPosition - Current scroll position
   * @returns {JSX.Element} Background container element
   */
  renderBackgrounds(scrollPosition, containerRef) {
    // Calculate section progress before rendering backgrounds
    this.calculateSectionProgress(scrollPosition);
    
    // Create a background container that spans the entire section
    return (
      <div className="section-backgrounds-container" style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1
      }}>
        {this.background.render({
          isActive: this.isActive,
          isVisible: this.isVisible,
          sectionProgress: this.progress,
          scrollPosition,
        })}
      </div>
    );
  }

  renderSubsections() {
    return (
      <div id={this.id} className="section-container">
        {this.title && (
          <div className="section-header">
            <h2 className="section-title">{this.title}</h2>
            {this.subtitle && <p className="section-subtitle">{this.subtitle}</p>}
          </div>
        )}
        
        {this.subsections.map((subsection, index) => {
          return subsection.render();
        })}
      </div>
    );
  }

  render(scrollPosition) {
    return (
      <section 
        ref={this.sectionRef}
        id={`section-${this.id}`} 
        className={`main-section ${this.isActive ? 'active' : ''} ${this.isVisible ? 'visible' : ''}`}
        data-section-id={this.id}
        data-order={this.order}
        style={{ position: 'relative' , height : "300vh" }} // Ensure section has relative positioning
      >
        {this.renderBackgrounds(scrollPosition, this.sectionRef)}
        {/* {this.renderSubsections()} */}
      </section>
    );
  }
}

export default Section;