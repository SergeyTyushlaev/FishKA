export function Main({ children, className = '' }) {
  return <main className={`flex-1 w-full ${className}`.trim()}>{children}</main>;
}

export default Main;
