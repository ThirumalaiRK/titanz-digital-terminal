import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-[#121212] group-[.toaster]:text-white group-[.toaster]:border-white/10 group-[.toaster]:shadow-2xl group-[.toaster]:rounded-3xl group-[.toaster]:p-5 group-[.toaster]:items-start",
          description: "group-[.toast]:text-gray-400 group-[.toast]:font-semibold group-[.toast]:mt-1 group-[.toast]:text-sm",
          actionButton:
            "group-[.toast]:bg-[#ff4444] group-[.toast]:text-white group-[.toast]:rounded-xl group-[.toast]:font-black group-[.toast]:uppercase group-[.toast]:tracking-wider",
          cancelButton:
            "group-[.toast]:bg-gray-800 group-[.toast]:text-gray-400 group-[.toast]:rounded-xl",
          title: "group-[.toast]:font-black group-[.toast]:text-xl group-[.toast]:text-white group-[.toast]:leading-tight group-[.toast]:tracking-tight",
          icon: "group-[.toast]:text-[#ff4444] group-[.toast]:w-6 group-[.toast]:h-6 group-[.toast]:-mt-1",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
