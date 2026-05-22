import StatsCard from '../components/StatsCard'

const Dashboard = () => {
  return (
    <div>
      <h1 className='text-4xl font-bold mb-10'>
        Dashboard
      </h1>

      <div className='grid grid-cols-4 gap-6'>
        <StatsCard title='Total Tasks' value='24' />

        <StatsCard title='Completed' value='12' />

        <StatsCard title='Pending' value='8' />

        <StatsCard title='Overdue' value='4' />
      </div>
    </div>
  )
}

export default Dashboard