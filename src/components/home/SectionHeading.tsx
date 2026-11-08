
interface SectionHeadingProps {
    eyebrow: string;
    title: string;
    subtitle?: string;
  }
  
  export default function SectionHeading({
    eyebrow,
    title,
    subtitle,
  }: SectionHeadingProps) {
    return (
      <div className="text-center mb-10">
        <p className="eyebrow mb-3">{eyebrow}</p>
  
        <h2 className="serif text-3xl sm:text-4xl text-[#514438]">
          {title}
        </h2>
  
        {subtitle && (
          <p className="text-sm text-[#887665] mt-3">
            {subtitle}
          </p>
        )}
      </div>
    );
  }
  