// The test app of the step pack: an admin demo of our own (MIT, the pack's licence), built from the
// components of the design system. Nothing is kept on a server: every page starts from the same data
// when it loads, so a run of the suite leaves the app as it found it.
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { App as AppContext, ConfigProvider, Layout, Menu, Typography } from 'antd';
import {
  AppstoreOutlined,
  BellOutlined,
  CalendarOutlined,
  FolderOutlined,
  FormOutlined,
  QuestionCircleOutlined,
  SettingOutlined,
  TableOutlined,
  WindowsOutlined,
} from '@ant-design/icons';
import SignUpPage from './pages/SignUpPage.jsx';
import PickersPage from './pages/PickersPage.jsx';
import UsersPage from './pages/UsersPage.jsx';
import WindowsPage from './pages/WindowsPage.jsx';
import FeedbackPage from './pages/FeedbackPage.jsx';
import TabsPage from './pages/TabsPage.jsx';
import UploadPage from './pages/UploadPage.jsx';
import { ProfilePage, SecurityPage, HelpPage } from './pages/SmallPages.jsx';

const PAGES = {
  'sign-up': { title: 'Sign up', element: <SignUpPage /> },
  pickers: { title: 'Pickers', element: <PickersPage /> },
  users: { title: 'Users', element: <UsersPage /> },
  windows: { title: 'Windows', element: <WindowsPage /> },
  feedback: { title: 'Feedback', element: <FeedbackPage /> },
  tabs: { title: 'Project tabs', element: <TabsPage /> },
  upload: { title: 'Upload', element: <UploadPage /> },
  profile: { title: 'Profile', element: <ProfilePage /> },
  security: { title: 'Security', element: <SecurityPage /> },
  docs: { title: 'Documentation', element: <HelpPage topic="Documentation" /> },
  support: { title: 'Support', element: <HelpPage topic="Support" /> },
};

const SIDE_MENU = [
  { key: 'sign-up', icon: <FormOutlined />, label: 'Sign up' },
  { key: 'pickers', icon: <CalendarOutlined />, label: 'Pickers' },
  { key: 'users', icon: <TableOutlined />, label: 'Users' },
  { key: 'windows', icon: <WindowsOutlined />, label: 'Windows' },
  { key: 'feedback', icon: <BellOutlined />, label: 'Feedback' },
  { key: 'tabs', icon: <AppstoreOutlined />, label: 'Project tabs' },
  {
    key: 'files',
    icon: <FolderOutlined />,
    label: 'Files',
    children: [{ key: 'upload', label: 'Upload' }],
  },
  {
    key: 'settings',
    icon: <SettingOutlined />,
    label: 'Settings',
    children: [
      { key: 'profile', label: 'Profile' },
      { key: 'security', label: 'Security' },
      { key: 'billing', label: 'Billing', disabled: true },
    ],
  },
];

const TOP_MENU = [
  { key: 'home', label: 'Home' },
  {
    key: 'help',
    icon: <QuestionCircleOutlined />,
    label: 'Help',
    children: [
      { key: 'docs', label: 'Documentation' },
      { key: 'support', label: 'Support' },
    ],
  },
];

const PARENT = { upload: 'files', profile: 'settings', security: 'settings' };

function currentPage() {
  const key = window.location.hash.replace(/^#\/?/, '');
  return PAGES[key] ? key : 'sign-up';
}

function Shell() {
  const [page, setPage] = useState(currentPage());
  const [openKeys, setOpenKeys] = useState(PARENT[currentPage()] ? [PARENT[currentPage()]] : []);

  useEffect(() => {
    const onHash = () => setPage(currentPage());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.title = `${PAGES[page].title} - Components admin demo`;
  }, [page]);

  const go = ({ key }) => {
    if (key === 'home') key = 'sign-up';
    window.location.hash = `/${key}`;
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Header style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Typography.Text strong style={{ color: '#fff', whiteSpace: 'nowrap' }}>Components admin demo</Typography.Text>
        <Menu
          theme="dark"
          mode="horizontal"
          aria-label="Top menu"
          items={TOP_MENU}
          selectedKeys={[page === 'docs' || page === 'support' ? page : 'home']}
          onClick={go}
          style={{ flex: 1, minWidth: 0 }}
        />
      </Layout.Header>
      <Layout>
        <Layout.Sider width={220} theme="light">
          <Menu
            mode="inline"
            aria-label="Main menu"
            items={SIDE_MENU}
            selectedKeys={[page]}
            openKeys={openKeys}
            onOpenChange={setOpenKeys}
            onClick={go}
            style={{ height: '100%' }}
          />
        </Layout.Sider>
        <Layout.Content style={{ padding: 24 }}>
          <main>
            <Typography.Title level={2}>{PAGES[page].title}</Typography.Title>
            <div key={page}>{PAGES[page].element}</div>
          </main>
        </Layout.Content>
      </Layout>
    </Layout>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConfigProvider>
      <AppContext>
        <Shell />
      </AppContext>
    </ConfigProvider>
  </React.StrictMode>,
);
