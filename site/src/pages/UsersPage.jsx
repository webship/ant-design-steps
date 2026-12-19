import React, { useState } from 'react';
import { App, Button, Card, Input, Popconfirm, Space, Table, Tag } from 'antd';
import { USERS } from '../data.js';

const COLOURS = { Active: 'green', Invited: 'blue', Suspended: 'red' };

// A table with what most admin lists have: columns that sort, a column with a filter menu, a column with a
// search box in its filter, pagination, rows that can be selected, and a delete action with a confirmation.
// The rows live in the page only: a reload brings every user back.
export default function UsersPage() {
  const { message } = App.useApp();
  const [users, setUsers] = useState(USERS);
  const [selected, setSelected] = useState([]);

  const remove = (record) => {
    setUsers((old) => old.filter((u) => u.key !== record.key));
    message.success(`${record.name} was deleted`);
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
          <Input placeholder="Search name" aria-label="Search name" value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()} style={{ marginBottom: 8, display: 'block' }} />
          <Space>
            <Button type="primary" size="small" onClick={() => confirm()}>Search</Button>
            <Button size="small" onClick={() => { clearFilters && clearFilters(); confirm(); }}>Reset</Button>
          </Space>
        </div>
      ),
      onFilter: (value, record) => record.name.toLowerCase().includes(String(value).toLowerCase()),
    },
    { title: 'Age', dataIndex: 'age', sorter: (a, b) => a.age - b.age },
    {
      title: 'City',
      dataIndex: 'city',
      filters: ['Amman', 'Berlin', 'London', 'New York', 'Sydney'].map((c) => ({ text: c, value: c })),
      onFilter: (value, record) => record.city === value,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (status) => <Tag color={COLOURS[status]}>{status}</Tag>,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Popconfirm title="Delete the user?" description={`${record.name} will be removed.`} okText="Yes" cancelText="No" onConfirm={() => remove(record)}>
          <Button type="link" danger>Delete</Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <Card title="Team members">
      <p>{selected.length ? `${selected.length} selected` : 'Nothing selected'}</p>
      <Table
        columns={columns}
        dataSource={users}
        rowSelection={{ selectedRowKeys: selected, onChange: setSelected }}
        pagination={{ defaultPageSize: 10, showSizeChanger: true, pageSizeOptions: [5, 10, 20], showTotal: (total) => `${total} users` }}
      />
    </Card>
  );
}
