import React, { useState } from 'react';
import { App, Button, Card, Drawer, Form, Input, Modal, Popconfirm, Select, Space, Typography } from 'antd';

// Windows over the page: a modal window with a form and its own validation, a drawer from the right side,
// a confirmation (a modal question) and a small question next to a button.
export default function WindowsPage() {
  const { message, modal } = App.useApp();
  const [editOpen, setEditOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [name, setName] = useState('Ada Lovelace');
  const [status, setStatus] = useState('Draft');
  const [form] = Form.useForm();

  const save = async () => {
    const values = await form.validateFields();
    setName(values.name);
    setEditOpen(false);
    message.success('Profile saved');
  };

  const askDelete = () => {
    modal.confirm({
      title: 'Delete the project?',
      content: 'The project and its files will be removed.',
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Keep it',
      onOk: () => {
        setStatus('Deleted');
        message.info('Project deleted');
      },
    });
  };

  return (
    <Card title="Project">
      <Typography.Paragraph>Owner: {name}</Typography.Paragraph>
      <Typography.Paragraph>Status: {status}</Typography.Paragraph>
      <Space wrap>
        <Button type="primary" onClick={() => { form.setFieldsValue({ name }); setEditOpen(true); }}>Edit profile</Button>
        <Button onClick={() => setDrawerOpen(true)}>Open filters</Button>
        <Button danger onClick={askDelete}>Delete project</Button>
        <Popconfirm title="Archive this project?" okText="Yes" cancelText="No" onConfirm={() => { setStatus('Archived'); message.success('Project archived'); }}>
          <Button>Archive</Button>
        </Popconfirm>
      </Space>

      <Modal title="Edit profile" open={editOpen} okText="Save" onOk={save} onCancel={() => setEditOpen(false)} destroyOnHidden>
        <Form form={form} layout="vertical" name="profile" preserve={false}>
          <Form.Item label="Full name" name="name" rules={[{ required: true, message: 'Please enter a name.' }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer title="Filters" open={drawerOpen} onClose={() => setDrawerOpen(false)} extra={<Button type="primary" onClick={() => { setDrawerOpen(false); message.success('Filters applied'); }}>Apply</Button>}>
        <Form layout="vertical" name="filters">
          <Form.Item label="Owner">
            <Input placeholder="Any owner" />
          </Form.Item>
          <Form.Item label="Status">
            <Select placeholder="Any status" options={['Draft', 'Published', 'Archived'].map((s) => ({ value: s, label: s }))} />
          </Form.Item>
        </Form>
        <Typography.Paragraph>Filters narrow the list of projects.</Typography.Paragraph>
      </Drawer>
    </Card>
  );
}
