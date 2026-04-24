import React, { useState, useEffect, useCallback } from 'react'
import {
  Table,
  Button,
  Input,
  Select,
  Space,
  Modal,
  Form,
  message,
  Popconfirm,
  Tag,
  Card
} from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined
} from '@ant-design/icons'

const { Option } = Select

const STORAGE_KEY = 'admin_user_management_state'
const USERS_STORAGE_KEY = 'admin_user_management_users'

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2)

const initialUsers = [
  { id: '1', username: 'admin', name: '管理员', email: 'admin@example.com', phone: '13800138000', status: 'active', role: 'admin', createTime: '2024-01-01 10:00:00' },
  { id: '2', username: 'zhangsan', name: '张三', email: 'zhangsan@example.com', phone: '13800138001', status: 'active', role: 'user', createTime: '2024-01-02 11:00:00' },
  { id: '3', username: 'lisi', name: '李四', email: 'lisi@example.com', phone: '13800138002', status: 'inactive', role: 'user', createTime: '2024-01-03 12:00:00' },
  { id: '4', username: 'wangwu', name: '王五', email: 'wangwu@example.com', phone: '13800138003', status: 'active', role: 'editor', createTime: '2024-01-04 13:00:00' },
  { id: '5', username: 'zhaoliu', name: '赵六', email: 'zhaoliu@example.com', phone: '13800138004', status: 'active', role: 'user', createTime: '2024-01-05 14:00:00' },
]

const UserManagement = () => {
  const [form] = Form.useForm()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [searchParams, setSearchParams] = useState({
    username: '',
    status: '',
    role: ''
  })
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  })
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  const loadFromStorage = useCallback(() => {
    try {
      const savedState = localStorage.getItem(STORAGE_KEY)
      if (savedState) {
        const parsed = JSON.parse(savedState)
        if (parsed.searchParams) setSearchParams(parsed.searchParams)
        if (parsed.pagination) setPagination(parsed.pagination)
        if (parsed.selectedRowKeys) setSelectedRowKeys(parsed.selectedRowKeys)
      }

      const savedUsers = localStorage.getItem(USERS_STORAGE_KEY)
      if (savedUsers) {
        setUsers(JSON.parse(savedUsers))
      } else {
        setUsers(initialUsers)
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialUsers))
      }
    } catch (e) {
      console.error('Failed to load from storage:', e)
      setUsers(initialUsers)
    }
  }, [])

  const saveToStorage = useCallback(() => {
    try {
      const state = {
        searchParams,
        pagination,
        selectedRowKeys
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
    } catch (e) {
      console.error('Failed to save to storage:', e)
    }
  }, [searchParams, pagination, selectedRowKeys, users])

  useEffect(() => {
    loadFromStorage()
  }, [loadFromStorage])

  useEffect(() => {
    if (users.length > 0) {
      saveToStorage()
    }
  }, [searchParams, pagination, selectedRowKeys, users, saveToStorage])

  const getFilteredUsers = useCallback(() => {
    return users.filter(user => {
      if (searchParams.username && !user.username.toLowerCase().includes(searchParams.username.toLowerCase())) {
        return false
      }
      if (searchParams.status && user.status !== searchParams.status) {
        return false
      }
      if (searchParams.role && user.role !== searchParams.role) {
        return false
      }
      return true
    })
  }, [users, searchParams])

  const getPaginatedUsers = useCallback(() => {
    const filtered = getFilteredUsers()
    const start = (pagination.current - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    return {
      data: filtered.slice(start, end),
      total: filtered.length
    }
  }, [getFilteredUsers, pagination])

  const handleSearch = () => {
    setLoading(true)
    setTimeout(() => {
      const filtered = getFilteredUsers()
      const total = filtered.length
      setPagination(prev => ({
        ...prev,
        current: 1,
        total
      }))
      setLoading(false)
    }, 300)
  }

  const handleReset = () => {
    setSearchParams({
      username: '',
      status: '',
      role: ''
    })
    setPagination({
      current: 1,
      pageSize: 10,
      total: users.length
    })
    setSelectedRowKeys([])
  }

  const handleAdd = () => {
    setEditingUser(null)
    form.resetFields()
    setIsModalOpen(true)
  }

  const handleEdit = (record) => {
    setEditingUser(record)
    form.setFieldsValue({
      username: record.username,
      name: record.name,
      email: record.email,
      phone: record.phone,
      role: record.role,
      status: record.status,
      password: '',
      confirmPassword: ''
    })
    setIsModalOpen(true)
  }

  const handleDelete = (id) => {
    const newUsers = users.filter(user => user.id !== id)
    setUsers(newUsers)
    message.success('删除成功')

    const { total } = getPaginatedUsers()
    const maxPage = Math.ceil(total / pagination.pageSize) || 1
    setPagination(prev => ({
      ...prev,
      current: Math.min(prev.current, maxPage),
      total
    }))
  }

  const validateUsernameUnique = (username, excludeId = null) => {
    const existing = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.id !== excludeId)
    return !existing
  }

  const handleModalOk = () => {
    form.validateFields()
      .then(values => {
        if (!validateUsernameUnique(values.username, editingUser?.id)) {
          form.setFields([
            {
              name: 'username',
              errors: ['该用户名已被使用']
            }
          ])
          return
        }

        if (editingUser) {
          const updateData = {
            name: values.name,
            email: values.email,
            phone: values.phone,
            role: values.role,
            status: values.status,
            updateTime: new Date().toLocaleString('zh-CN')
          }

          if (values.password) {
            if (values.password.length < 6) {
              form.setFields([
                {
                  name: 'password',
                  errors: ['密码至少6个字符']
                }
              ])
              return
            }
            updateData.password = values.password
          }

          const newUsers = users.map(user =>
            user.id === editingUser.id
              ? { ...user, ...updateData }
              : user
          )
          setUsers(newUsers)
          message.success('更新成功')
        } else {
          if (values.password !== values.confirmPassword) {
            form.setFields([
              {
                name: 'confirmPassword',
                errors: ['两次输入的密码不一致']
              }
            ])
            return
          }

          const newUser = {
            id: generateId(),
            username: values.username,
            password: values.password,
            name: values.name,
            email: values.email,
            phone: values.phone,
            role: values.role,
            status: values.status,
            createTime: new Date().toLocaleString('zh-CN')
          }
          setUsers([newUser, ...users])
          message.success('添加成功')
        }
        setIsModalOpen(false)
      })
      .catch(errorInfo => {
        console.log('表单验证失败:', errorInfo)
      })
  }

  const handleTableChange = (page, filters, sorter) => {
    setPagination(prev => ({
      ...prev,
      current: page.current,
      pageSize: page.pageSize
    }))
  }

  const handleRowSelectionChange = (newSelectedRowKeys) => {
    setSelectedRowKeys(newSelectedRowKeys)
  }

  const { data: paginatedData, total } = getPaginatedUsers()

  const columns = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      width: 120,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 100,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      width: 200,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      width: 130,
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 100,
      render: (role) => {
        const roleMap = {
          admin: { text: '管理员', color: '#faad14' },
          editor: { text: '编辑员', color: '#52c41a' },
          user: { text: '普通用户', color: '#1890ff' }
        }
        const { text, color } = roleMap[role] || { text: role, color: '#999' }
        return <Tag color={color}>{text}</Tag>
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const statusMap = {
          active: { text: '启用', color: '#52c41a' },
          inactive: { text: '禁用', color: '#ff4d4f' }
        }
        const { text, color } = statusMap[status] || { text: status, color: '#999' }
        return <Tag color={color}>{text}</Tag>
      }
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description={`确定要删除用户 "${record.name}" 吗？`}
            onConfirm={() => handleDelete(record.id)}
            okText="确认"
            cancelText="取消"
            okButtonProps={{ danger: true }}
            placement="top"
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  const rowSelection = {
    selectedRowKeys,
    onChange: handleRowSelectionChange,
  }

  return (
    <div className="user-management">
      <Card
        title="用户管理"
        bordered={false}
        className="user-management-card"
      >
        <Space style={{ marginBottom: 16 }} wrap>
          <Input
            placeholder="请输入用户名"
            value={searchParams.username}
            onChange={(e) => setSearchParams({ ...searchParams, username: e.target.value })}
            style={{ width: 200 }}
            prefix={<SearchOutlined style={{ color: '#999' }} />}
            allowClear
          />
          <Select
            placeholder="请选择状态"
            value={searchParams.status || undefined}
            onChange={(value) => setSearchParams({ ...searchParams, status: value })}
            style={{ width: 150 }}
            allowClear
          >
            <Option value="active">启用</Option>
            <Option value="inactive">禁用</Option>
          </Select>
          <Select
            placeholder="请选择角色"
            value={searchParams.role || undefined}
            onChange={(value) => setSearchParams({ ...searchParams, role: value })}
            style={{ width: 150 }}
            allowClear
          >
            <Option value="admin">管理员</Option>
            <Option value="editor">编辑员</Option>
            <Option value="user">普通用户</Option>
          </Select>
          <Button type="primary" onClick={handleSearch} icon={<SearchOutlined />}>
            搜索
          </Button>
          <Button onClick={handleReset} icon={<ReloadOutlined />}>
            重置
          </Button>
        </Space>

        <div style={{ marginBottom: 16 }}>
          <Button type="primary" onClick={handleAdd} icon={<PlusOutlined />}>
            新增用户
          </Button>
          {selectedRowKeys.length > 0 && (
            <span style={{ marginLeft: 8 }}>
              已选择 {selectedRowKeys.length} 项
            </span>
          )}
        </div>

        <div className="table-container">
          <Table
            rowKey="id"
            columns={columns}
            dataSource={paginatedData}
            loading={loading}
            rowSelection={rowSelection}
            pagination={{
              ...pagination,
              total,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条数据`,
              pageSizeOptions: ['5', '10', '20', '50']
            }}
            onChange={handleTableChange}
            scroll={{ x: 1100, y: 'calc(100% - 60px)' }}
          />
        </div>
      </Card>

      <Modal
        title={editingUser ? '编辑用户' : '新增用户'}
        open={isModalOpen}
        onOk={handleModalOk}
        onCancel={() => setIsModalOpen(false)}
        okText="确认"
        cancelText="取消"
        width={600}
        destroyOnClose
        bodyStyle={{ maxHeight: '70vh', overflow: 'auto' }}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'active',
            role: 'user'
          }}
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 2, message: '用户名至少2个字符' },
              { max: 20, message: '用户名最多20个字符' },
              { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线' }
            ]}
          >
            <Input placeholder="请输入用户名" />
          </Form.Item>

          {editingUser ? (
            <div style={{ marginBottom: 24, padding: '16px', background: '#f5f5f5', borderRadius: 6 }}>
              <div style={{ marginBottom: 12, color: '#666', fontSize: 13 }}>
                密码修改（可选）：如果不修改密码，请留空
              </div>
              <Form.Item
                name="password"
                label="新密码"
                style={{ marginBottom: 8 }}
                rules={[
                  { min: 6, message: '密码至少6个字符' },
                  { max: 20, message: '密码最多20个字符' }
                ]}
              >
                <Input.Password placeholder="请输入新密码（留空则不修改）" />
              </Form.Item>
              <Form.Item
                name="confirmPassword"
                label="确认新密码"
                dependencies={['password']}
                rules={[
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const password = getFieldValue('password')
                      if (!password) {
                        return Promise.resolve()
                      }
                      if (!value) {
                        return Promise.reject('请确认密码')
                      }
                      if (value !== password) {
                        return Promise.reject('两次输入的密码不一致')
                      }
                      return Promise.resolve()
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="请再次输入新密码" />
              </Form.Item>
            </div>
          ) : (
            <>
              <Form.Item
                name="password"
                label="密码"
                rules={[
                  { required: true, message: '请输入密码' },
                  { min: 6, message: '密码至少6个字符' },
                  { max: 20, message: '密码最多20个字符' }
                ]}
              >
                <Input.Password placeholder="请输入密码" />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="确认密码"
                dependencies={['password']}
                rules={[
                  { required: true, message: '请确认密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve()
                      }
                      return Promise.reject('两次输入的密码不一致')
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="请再次输入密码" />
              </Form.Item>
            </>
          )}

          <Form.Item
            name="name"
            label="姓名"
            rules={[
              { required: true, message: '请输入姓名' },
              { max: 50, message: '姓名最多50个字符' }
            ]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>

          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>

          <Form.Item
            name="phone"
            label="手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }
            ]}
          >
            <Input placeholder="请输入手机号" maxLength={11} />
          </Form.Item>

          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select placeholder="请选择角色">
              <Option value="admin">管理员</Option>
              <Option value="editor">编辑员</Option>
              <Option value="user">普通用户</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select placeholder="请选择状态">
              <Option value="active">启用</Option>
              <Option value="inactive">禁用</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default UserManagement
