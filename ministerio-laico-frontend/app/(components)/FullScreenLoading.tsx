interface FullScreenLoadingProps {
  text?: string;
}

export default function FullScreenLoading({ text = 'Cargando...' }: FullScreenLoadingProps) {
  return (
    <div 
      className="w-screen h-screen flex flex-col items-center justify-center"
      style={{ backgroundColor: '#3c845b' }}
    >
      {/* Círculo blanco con spinner adentro */}
      <div className="relative w-[60px] h-[60px] rounded-full bg-white flex items-center justify-center">
        <div 
          className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-green-500 animate-spin"
        />
      </div>

      {/* Texto */}
      <p className="mt-4 text-white font-bold text-[20px]">
        {text}
      </p>
    </div>
  );
}