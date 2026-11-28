import useInView from '../../hooks/useInView'

// Wrap a block of a section in this. Anything inside with the class "reveal-item" stays hidden
// until the block scrolls into view, then plays its entrance (see the "Motion" part of src/index.css).
//   data-reveal="pop" | "drop" on an item picks a different entrance (default is a rise).
//   style={stagger(i)} on an item makes it start a little later than the one before.
export default function RevealGroup({ as: Tag = 'div', className = '', children, ...rest }) {
  const [ref, inView] = useInView()
  return (
    <Tag ref={ref} data-in={inView} className={`reveal-group ${className}`} {...rest}>
      {children}
    </Tag>
  )
}
