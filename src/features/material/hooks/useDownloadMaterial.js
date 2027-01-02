import { useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { downloadMaterial } from '../services/downloadMaterial';
import { markDownloaded } from '../store/materialSlice';

// The Download button's job: save the file, then mark the item. A second click while the
// same file is still coming is ignored.
export default function useDownloadMaterial() {
  const dispatch = useDispatch();
  const busy = useRef(new Set());

  return useCallback(
    async item => {
      if (busy.current.has(item.id)) {
        return;
      }
      busy.current.add(item.id);
      const toastId = toast.loading(`Downloading ${item.title}…`);
      try {
        await downloadMaterial(item);
        dispatch(markDownloaded(item.id));
        toast.success('Saved to your downloads', { id: toastId });
      } catch {
        toast.error("Couldn't download. Check your connection and try again.", {
          id: toastId,
        });
      } finally {
        busy.current.delete(item.id);
      }
    },
    [dispatch],
  );
}
