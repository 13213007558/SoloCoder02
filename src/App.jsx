import React from 'react'
import { Layout, Menu } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import UserManagement from './components/UserManagement'

const { Header, Content, Sider } = Layout

const App = () => {
  return (
    <Layout style={{ height: '100vh' }}>
      <Header style={{
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)'
      }}>
        <div style={{
          color: '#fff',
          fontSize: '20px',
          fontWeight: 'bold',
          marginRight: '24px'
        }}>
          后台管理系统
        </div>
      </Header>
      <Layout style={{ height: 'calc(100vh - 64px)' }}>
        <Sider width={200} style={{ background: '#fff', height: '100%' }}>
          <Menu
            mode="inline"
            defaultSelectedKeys={['1']}
            defaultOpenKeys={['sub1']}
            style={{ height: '100%', borderRight: 0 }}
          >
            <Menu.Item key="1" icon={<UserOutlined />}>
              用户管理
            </Menu.Item>
          </Menu>
        </Sider>
        <Content style={{
          padding: '24px',
          height: '100%',
          overflow: 'hidden'
        }}>
          <div style={{
            background: '#fff',
            padding: 24,
            height: '100%',
            borderRadius: 8,
            overflow: 'hidden'
          }}>
            <UserManagement />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}

export default App
