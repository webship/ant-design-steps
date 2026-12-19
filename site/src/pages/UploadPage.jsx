import React from 'react';
import { App, Button, Card, Upload } from 'antd';
import { InboxOutlined, UploadOutlined } from '@ant-design/icons';

// Uploads: a button with a list of files (only text and PDF files under 1 MB; the demo's server refuses a
// file whose name has "fail" in it), and a drop area. The server keeps nothing.
export default function UploadPage() {
  const { message } = App.useApp();

  const check = (file) => {
    const allowed = file.type === 'text/plain' || file.type === 'application/pdf' || /\.(txt|pdf)$/i.test(file.name);
    if (!allowed) {
      message.error(`${file.name} is not a text or PDF file`);
      return Upload.LIST_IGNORE;
    }
    if (file.size > 1024 * 1024) {
      message.error(`${file.name} is larger than 1 MB`);
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  const onChange = ({ file }) => {
    if (file.status === 'done') message.success(`${file.name} uploaded`);
    if (file.status === 'error') message.error(`${file.name} could not be uploaded`);
  };

  return (
    <>
      <Card title="Attachments" style={{ marginBottom: 24, maxWidth: 640 }}>
        <Upload name="file" action="/api/upload" beforeUpload={check} onChange={onChange} multiple>
          <Button icon={<UploadOutlined />}>Select files</Button>
        </Upload>
      </Card>
      <Card title="Drop area" style={{ maxWidth: 640 }}>
        <Upload.Dragger name="file" action="/api/upload" beforeUpload={check} onChange={onChange} multiple>
          <p className="ant-upload-drag-icon"><InboxOutlined /></p>
          <p>Click or drag files here to upload</p>
          <p>Text and PDF files, up to 1 MB each.</p>
        </Upload.Dragger>
      </Card>
    </>
  );
}
