/* Win32 same-volume publication glue for the Godot host. */
#include <windows.h>
#include <shellapi.h>

static DWORD directory_identity(const wchar_t *path)
{
    HANDLE directory = CreateFileW(path, FILE_READ_ATTRIBUTES,
        FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, NULL, OPEN_EXISTING,
        FILE_FLAG_BACKUP_SEMANTICS | FILE_FLAG_OPEN_REPARSE_POINT, NULL);
    if (directory == INVALID_HANDLE_VALUE)
        return 1;

    BY_HANDLE_FILE_INFORMATION info;
    BOOL read = GetFileInformationByHandle(directory, &info);
    CloseHandle(directory);
    if (!read || !(info.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) ||
        (info.dwFileAttributes & FILE_ATTRIBUTE_REPARSE_POINT))
        return 1;

    DWORD parts[] = {info.dwVolumeSerialNumber, info.nFileIndexHigh, info.nFileIndexLow,
        info.ftCreationTime.dwHighDateTime, info.ftCreationTime.dwLowDateTime};
    char result[41];
    for (int i = 0; i < 5; i++)
        for (int digit = 0; digit < 8; digit++)
            result[i * 8 + digit] = "0123456789abcdef"[(parts[i] >> (28 - digit * 4)) & 15];
    result[40] = '\n';
    DWORD written;
    return WriteFile(GetStdHandle(STD_OUTPUT_HANDLE), result, sizeof(result), &written, NULL) &&
        written == sizeof(result) ? 0 : 1;
}

static DWORD running(const wchar_t *value)
{
    DWORD pid = 0;
    while (*value) {
        if (*value < L'0' || *value > L'9' || pid > 214748364)
            return 2;
        pid = pid * 10 + (*value++ - L'0');
    }
    if (!pid || pid > 2147483647)
        return 2;

    HANDLE process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE, pid);
    if (!process)
        return GetLastError() == ERROR_INVALID_PARAMETER ? 1 : 2;

    DWORD code;
    BOOL read = GetExitCodeProcess(process, &code);
    CloseHandle(process);
    return read ? (code == STILL_ACTIVE ? 0 : 1) : 2;
}

void WINAPI entry(void)
{
    int argc;
    wchar_t **argv = CommandLineToArgvW(GetCommandLineW(), &argc);
    if (!argv)
        ExitProcess(2);
    if (argc == 3 && lstrcmpW(argv[1], L"running") == 0)
        ExitProcess(running(argv[2]));
    if (argc == 3 && lstrcmpW(argv[1], L"directory-identity") == 0)
        ExitProcess(directory_identity(argv[2]));
    if (argc != 4)
        ExitProcess(2);

    DWORD flags = MOVEFILE_WRITE_THROUGH;
    if (lstrcmpW(argv[1], L"replace") == 0)
        flags |= MOVEFILE_REPLACE_EXISTING;
    else if (lstrcmpW(argv[1], L"publish") != 0)
        ExitProcess(2);

    BOOL moved = MoveFileExW(argv[2], argv[3], flags);
    LocalFree(argv);
    ExitProcess(moved ? 0 : 1);
}
