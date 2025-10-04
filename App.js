import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('admin@company.com');
  const [password, setPassword] = useState('password123');
  const [activeTab, setActiveTab] = useState('expenses');
  const [expenses, setExpenses] = useState([]);
  const [users, setUsers] = useState([
    {
      id: 1,
      name: 'Admin User',
      email: 'admin@company.com',
      password: 'password123',
      role: 'admin',
      is_manager_approver: true
    }
  ]);
  
  const [newExpense, setNewExpense] = useState({
    amount: '',
    category: 'Food',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'employee',
    is_manager_approver: false
  });

  // Load data on start
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    const savedExpenses = localStorage.getItem('expenses');
    const savedUsers = localStorage.getItem('users');
    
    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
    if (savedUsers) setUsers(JSON.parse(savedUsers));
  }, []);

  // Save data when changes
  useEffect(() => {
    if (user) localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('expenses', JSON.stringify(expenses));
    localStorage.setItem('users', JSON.stringify(users));
  }, [user, expenses, users]);

  const login = (e) => {
    e.preventDefault();
    const userData = users.find(u => u.email === email && u.password === password);
    
    if (userData) {
      setUser(userData);
    } else {
      alert('Invalid credentials. Use: admin@company.com / password123');
    }
  };

  const logout = () => {
    setUser(null);
    setEmail('admin@company.com');
    setPassword('password123');
  };

  const submitExpense = (e) => {
    e.preventDefault();
    const expense = {
      id: Date.now(),
      employee_id: user.id,
      employee_name: user.name,
      amount: parseFloat(newExpense.amount),
      category: newExpense.category,
      description: newExpense.description,
      date: newExpense.date,
      status: 'pending'
    };
    
    setExpenses(prev => [...prev, expense]);
    setNewExpense({
      amount: '',
      category: 'Food',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
    alert('Expense submitted!');
  };

  const approveExpense = (expenseId, decision) => {
    setExpenses(prev => prev.map(expense => 
      expense.id === expenseId ? { ...expense, status: decision } : expense
    ));
    alert(`Expense ${decision}!`);
  };

  const createUser = (e) => {
    e.preventDefault();
    const userData = {
      id: Date.now(),
      name: newUser.name,
      email: newUser.email,
      password: newUser.password,
      role: newUser.role,
      is_manager_approver: newUser.role === 'manager' || newUser.is_manager_approver
    };
    
    setUsers(prev => [...prev, userData]);
    setNewUser({
      name: '',
      email: '',
      password: '',
      role: 'employee',
      is_manager_approver: false
    });
    alert('User created!');
  };

  const pendingApprovals = expenses.filter(expense => 
    expense.status === 'pending' && expense.employee_id !== user?.id
  );

  const myExpenses = expenses.filter(expense => expense.employee_id === user?.id);

  if (!user) {
    return (
      <div className="app">
        <div className="auth-container">
          <h1>Expense Management System</h1>
          <div className="auth-form">
            <form onSubmit={login}>
              <h2>Login</h2>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="submit">Login</button>
              <p className="demo-note">Use: admin@company.com / password123</p>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Expense Management System</h1>
        <div className="user-info">
          <span>Welcome, {user.name} ({user.role})</span>
          {user.is_manager_approver && <span className="badge">Approver</span>}
          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="tabs">
        <button 
          className={activeTab === 'expenses' ? 'active' : ''} 
          onClick={() => setActiveTab('expenses')}
        >
          My Expenses ({myExpenses.length})
        </button>
        
        {user.is_manager_approver && (
          <button 
            className={activeTab === 'approvals' ? 'active' : ''} 
            onClick={() => setActiveTab('approvals')}
          >
            Approvals ({pendingApprovals.length})
          </button>
        )}
        
        {user.role === 'admin' && (
          <button 
            className={activeTab === 'users' ? 'active' : ''} 
            onClick={() => setActiveTab('users')}
          >
            Users ({users.length})
          </button>
        )}
      </div>

      <div className="content">
        {activeTab === 'expenses' && (
          <div className="tab-content">
            <div className="form-section">
              <h2>Submit New Expense</h2>
              <form onSubmit={submitExpense}>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Amount"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                  required
                />
                <select
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                >
                  <option value="Food">Food</option>
                  <option value="Travel">Travel</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  type="text"
                  placeholder="Description"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                  required
                />
                <input
                  type="date"
                  value={newExpense.date}
                  onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                  required
                />
                <button type="submit">Submit Expense</button>
              </form>
            </div>

            <div className="list-section">
              <h2>My Expenses</h2>
              {myExpenses.length === 0 ? (
                <p>No expenses yet.</p>
              ) : (
                myExpenses.map(expense => (
                  <div key={expense.id} className="expense-item">
                    <div>${expense.amount} - {expense.category}</div>
                    <div>{expense.description}</div>
                    <div className={`status ${expense.status}`}>{expense.status}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'approvals' && (
          <div className="tab-content">
            <h2>Pending Approvals</h2>
            {pendingApprovals.length === 0 ? (
              <p>No pending approvals.</p>
            ) : (
              pendingApprovals.map(expense => (
                <div key={expense.id} className="approval-item">
                  <div>
                    <div>{expense.employee_name}: ${expense.amount}</div>
                    <div>{expense.description}</div>
                  </div>
                  <div>
                    <button onClick={() => approveExpense(expense.id, 'approved')}>Approve</button>
                    <button onClick={() => approveExpense(expense.id, 'rejected')}>Reject</button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="tab-content">
            <div className="form-section">
              <h2>Create User</h2>
              <form onSubmit={createUser}>
                <input
                  type="text"
                  placeholder="Name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  required
                />
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                >
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
                <label>
                  <input
                    type="checkbox"
                    checked={newUser.is_manager_approver}
                    onChange={(e) => setNewUser({...newUser, is_manager_approver: e.target.checked})}
                  />
                  Manager Approver
                </label>
                <button type="submit">Create User</button>
              </form>
            </div>

            <div className="list-section">
              <h2>All Users</h2>
              {users.map(userItem => (
                <div key={userItem.id} className="user-item">
                  <div>{userItem.name}</div>
                  <div>{userItem.email}</div>
                  <div>{userItem.role}</div>
                  <div>{userItem.is_manager_approver ? 'Approver' : 'Not Approver'}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;