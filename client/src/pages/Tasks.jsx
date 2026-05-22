const Tasks = () => {
  return (
    <div>
      <h1 className='text-4xl font-bold mb-10'>
        Tasks Board
      </h1>

      <div className='grid grid-cols-3 gap-6'>
        <div className='bg-gray-200 rounded-2xl p-5 min-h-[600px]'>
          <h2 className='text-2xl font-bold mb-5'>
            Todo
          </h2>
        </div>

        <div className='bg-gray-200 rounded-2xl p-5 min-h-[600px]'>
          <h2 className='text-2xl font-bold mb-5'>
            In Progress
          </h2>
        </div>

        <div className='bg-gray-200 rounded-2xl p-5 min-h-[600px]'>
          <h2 className='text-2xl font-bold mb-5'>
            Done
          </h2>
        </div>
      </div>
    </div>
  )
}

export default Tasks