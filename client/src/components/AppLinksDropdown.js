import { useState, useEffect } from 'react';
import {
    IconButton, Popover, List, ListItemButton, ListItemText, ListItemIcon,
    CircularProgress, Box, Typography
} from '@mui/material';
import AppsIcon from '@mui/icons-material/Apps';

const EXCLUDED_SUBDOMAIN = 'glossar.aktivismus.org';
const API_URL = 'https://overview.aktivismus.org/app_list';

const AppLinksDropdown = ({ iconColor = "inherit" }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (anchorEl && entries.length === 0 && !loading && !error) {
            setLoading(true);
            fetch(API_URL)
                .then(res => {
                    if (!res.ok) throw new Error('Failed to fetch');
                    return res.json();
                })
                .then(data => {
                    const allEntries = data.entries || [];
                    const filtered = allEntries.filter(entry => {
                        try {
                            const host = new URL(entry.url).host;
                            return host !== EXCLUDED_SUBDOMAIN;
                        } catch {
                            return false;
                        }
                    });
                    setEntries(filtered);
                })
                .catch(() => setError('Fehler beim Laden der Apps'))
                .finally(() => setLoading(false));
        }
    }, [anchorEl, entries.length, loading, error]);

    const handleOpen = (event) => setAnchorEl(event.currentTarget);
    const handleClose = () => setAnchorEl(null);

    return (
        <>
            <IconButton
                aria-label="Weitere Apps"
                color={iconColor}
                onClick={handleOpen}
                sx={{
                    borderRadius: 2,
                    transition: 'background-color 0.3s ease',
                    '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
                }}
            >
                <AppsIcon />
            </IconButton>
            <Popover
                open={Boolean(anchorEl)}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                    paper: {
                        sx: {
                            mt: 1,
                            borderRadius: 3,
                            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                        },
                    },
                }}
            >
                <Box sx={{ minWidth: 250, maxWidth: 350 }}>
                    <Box sx={{ px: 2, pt: 2, pb: 1.5, borderBottom: 1, borderColor: 'divider' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            Weiteres
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Sachen, die wir sonst noch so anbieten :)
                        </Typography>
                    </Box>
                    <List sx={{ py: 1, px: 1, maxHeight: 360, overflowY: 'auto' }}>
                        {loading && (
                            <ListItemButton disabled sx={{ borderRadius: 2 }}>
                                <ListItemIcon sx={{ minWidth: 36 }}>
                                    <CircularProgress size={20} color="primary" />
                                </ListItemIcon>
                                <ListItemText primary="Lädt..." primaryTypographyProps={{ variant: 'body2' }} />
                            </ListItemButton>
                        )}
                        {error && (
                            <Box sx={{ px: 2, py: 1 }}>
                                <Typography variant="body2" color="error.main">{error}</Typography>
                            </Box>
                        )}
                        {!loading && !error && entries.map(entry => (
                            <ListItemButton
                                key={entry.url}
                                component="a"
                                href={entry.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={{
                                    borderRadius: 2,
                                    transition: 'background-color 0.2s ease',
                                    '&:hover': { backgroundColor: 'action.hover' },
                                }}
                            >
                                <ListItemIcon sx={{ minWidth: 36 }}>
                                    <Box
                                        component="img"
                                        src={entry.image}
                                        alt={entry.name}
                                        sx={{ width: 28, height: 28, borderRadius: 1, objectFit: 'contain' }}
                                    />
                                </ListItemIcon>
                                <ListItemText
                                    primary={entry.name}
                                />
                            </ListItemButton>
                        ))}
                    </List>
                </Box>
            </Popover>
        </>
    );
};

export default AppLinksDropdown;
