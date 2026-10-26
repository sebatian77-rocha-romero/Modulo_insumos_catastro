import styles from './Sections.module.css'

export function SectionContainer_h({ children, className = '' }) {
    return (
        <section className={`${styles.section_container_h} ${className}`}>
            {children}
        </section>
    )
}

export function SectionHeader({ children, className = '' }) {
    return (
        <div className={`${styles.sectionHeader} ${className}`}>
            {children}
        </div>
    )
}

export function SectionContent({ children, className = '' }) {
    return (
        <div className={`${styles.sectionContent} ${className}`}>
            {children}
        </div>
    )
}

export function SectionHeader_2({ children, className = '' }) {
    return (
        <div className={`${styles.sectionHeader_2} ${className}`}>
            {children}
        </div>
    )
}