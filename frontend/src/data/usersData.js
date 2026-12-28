export const INITIAL_USERS = [
  {
    id: 'user-1',
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@example.in',
    password: 'Sakura@2026',
    phone: '9876543210',
    city: 'Mumbai',
    gender: 'Male',
    emergencyContact: '9820112233',
    role: 'customer',
    status: 'Active',
    joinedDate: '2026-06-14',
    savedTravelers: [
      { id: 'trav-1', fullName: 'Aarav Sharma', age: 28, gender: 'Male' },
      { id: 'trav-2', fullName: 'Diya Sharma', age: 26, gender: 'Female' },
      { id: 'trav-3', fullName: 'Rohan Sharma', age: 54, gender: 'Male' },
    ],
  },

  {
    id: 'admin-1',
    fullName: 'Ananya Verma',
    email: 'admin@gmail.com',
    password: 'admin123',
    phone: '8000123456',
    city: 'Bengaluru',
    role: 'admin',
    status: 'Active',
    joinedDate: '2026-01-10',
  },
];
