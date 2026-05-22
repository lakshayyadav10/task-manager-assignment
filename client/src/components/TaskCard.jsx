const TaskCard = ({ task }) => {
  return (
    <div className='bg-white rounded-2xl shadow-md p-5 mb-4'>
      <div className='flex justify-between items-center'>
        <h2 className='font-bold text-lg'>
          {task.title}
        </h2>

        <span className='bg-red-100 text-red-500 px-3 py-1 rounded-full text-sm'>
          {task.priority}
        </span>
      </div>

      <p className='text-gray-500 mt-3'>
        {task.description}
      </p>

      <div className='mt-4 text-sm text-gray-400'>
        Assigned To: {task.assignedTo?.name}
      </div>
    </div>
  )
}

export default TaskCard