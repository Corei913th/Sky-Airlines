import Logo from "@/components/Logo";


type FormHeaderProps = {
  message: string
  title: string
}

const FormHeader = ({ message, title }: FormHeaderProps) => {
  return (
    <div className="text-center mb-8">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-transparent rounded-2xl shadow-none mb-4">
        <div className="w-17 h-17 bg-transparent rounded-xl flex items-center justify-center ">
          <Logo />
        </div>
      </div>
      <h1 className="text-3xl font-bold text-(--hero-floating-text-strong) mb-2">
        {title} !
      </h1>
      <p className="text-gray-600">
        {message}
      </p>
    </div>
  )
}

export default FormHeader
