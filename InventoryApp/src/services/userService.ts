import { Role } from '../utils/mockData';
import { apiRequest } from './api';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  avatar?: string | null;
  createdAt?: string;
}

type BackendUser = {
  _id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  avatar?: string | null;
  createdAt?: string;
};

type UserListResponse = {
  data: BackendUser[];
};

type UserResponse = {
  data: BackendUser;
};

export type CreateUserPayload = {
  name: string;
  email: string;
  password: string;
  role: Role;
};

export type UpdateUserPayload = {
  name?: string;
  role?: Role;
  isActive?: boolean;
  avatar?: string | null;
};

const mapUser = (user: BackendUser): UserRecord => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  avatar: user.avatar,
  createdAt: user.createdAt,
});

export const userService = {
  async getUsers(role?: Role): Promise<UserRecord[]> {
    const query = role ? `?role=${role}` : '';
    const response = await apiRequest<UserListResponse>(`/users${query}`);
    return response.data.map(mapUser);
  },

  async createUser(payload: CreateUserPayload): Promise<UserRecord> {
    const response = await apiRequest<UserResponse>('/users', {
      method: 'POST',
      body: payload,
    });
    return mapUser(response.data);
  },

  async updateUser(id: string, payload: UpdateUserPayload): Promise<UserRecord> {
    const response = await apiRequest<UserResponse>(`/users/${id}`, {
      method: 'PUT',
      body: payload,
    });
    return mapUser(response.data);
  },

  deleteUser(id: string) {
    return apiRequest<{ message: string }>(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};
