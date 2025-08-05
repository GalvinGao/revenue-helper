import { Group, Text, rem } from '@mantine/core';
import type { DropzoneProps, FileWithPath } from '@mantine/dropzone';
import { Dropzone } from '@mantine/dropzone';
import { IconPhoto, IconUpload, IconX } from '@tabler/icons-react';
import type { FC } from 'react';
import { useState } from 'react';

interface FileUploadProps extends Partial<DropzoneProps> {
  onFileSelect: (file: File) => void;
}

const FileUpload: FC<FileUploadProps> = ({ onFileSelect, ...props }) => {
  const [uploading, setUploading] = useState(false);

  const handleDrop = (files: FileWithPath[]) => {
    if (files.length > 0) {
      setUploading(true);
      onFileSelect(files[0]);
      setUploading(false);
    }
  };

  return (
    <Dropzone
      onDrop={handleDrop}
      onReject={(files) => console.log('rejected files', files)}
      maxSize={50 * 1024 ** 2} // 50MB
      accept={{
        'text/csv': ['.csv'],
        'application/vnd.ms-excel': ['.csv'],
      }}
      loading={uploading}
      {...props}
    >
      <Group justify="center" gap="xl" mih={220} style={{ pointerEvents: 'none' }}>
        <Dropzone.Accept>
          <IconUpload
            style={{ width: rem(52), height: rem(52), color: 'var(--mantine-color-blue-6)' }}
            stroke={1.5}
          />
        </Dropzone.Accept>
        <Dropzone.Reject>
          <IconX
            style={{ width: rem(52), height: rem(52), color: 'var(--mantine-color-red-6)' }}
            stroke={1.5}
          />
        </Dropzone.Reject>
        <Dropzone.Idle>
          <IconPhoto
            style={{ width: rem(52), height: rem(52), color: 'var(--mantine-color-dimmed)' }}
            stroke={1.5}
          />
        </Dropzone.Idle>

        <div>
          <Text size="xl" inline>
            Drag CSV files here or click to select files
          </Text>
          <Text size="sm" c="dimmed" inline mt={7}>
            Upload your revenue report CSV file (max 50MB)
          </Text>
        </div>
      </Group>
    </Dropzone>
  );
};

export default FileUpload;