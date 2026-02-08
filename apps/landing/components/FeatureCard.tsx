interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  iconBg: string;
}

export function FeatureCard({ icon, title, description, iconBg }: FeatureCardProps) {
  return (
    <div className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:border-orange-100 hover:shadow-md">
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${iconBg}`}
      >
        {icon}
      </div>
      <h3 className="text-lg font-bold text-gray-900">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-gray-600">{description}</p>
    </div>
  );
}
